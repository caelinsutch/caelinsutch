// Local-only screenshot service. Never embed foreign HTML in the app origin.
import { chromium } from "playwright";
import { Agent, fetch } from "undici";
import ipaddr from "ipaddr.js";
import { lookup } from "node:dns/promises";

import { publicURL, allowsFrame, readLayout } from "./capture-shared.mjs";
export { publicURL };
// Validate at connection time so DNS changes cannot redirect a checked
// hostname to a private interface. Chromium itself has no direct network.
function publicLookup(host, options, callback) {
  lookup(host, { family: 4, all: true }).then((records) => {
    const allowed = records.filter(
      (r) => ipaddr.parse(r.address).range() === "unicast",
    );
    if (!allowed.length) return callback(Error("No public address"));
    if (options.all) callback(null, allowed);
    else callback(null, allowed[0].address, 4);
  }, callback);
}
export async function capture(url, signal) {
  const browser = await chromium.launch({
    chromiumSandbox: true,
    timeout: 6000,
    args: [
      "--proxy-server=http://127.0.0.1:1",
      "--proxy-bypass-list=<-loopback>",
      "--disable-quic",
      "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
    ],
  });
  const dispatcher = new Agent({
    connect: { lookup: publicLookup, timeout: 5000 },
    connections: 5,
  });
  const stop = () => {
    void browser.close().catch(() => {});
  };
  signal.addEventListener("abort", stop, { once: true });
  try {
    signal.throwIfAborted();
    const context = await browser.newContext({
      viewport: { width: 900, height: 546 },
      deviceScaleFactor: 2,
      serviceWorkers: "block",
      acceptDownloads: false,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    let count = 0,
      bytes = 0;
    const agent = await page.evaluate(() => navigator.userAgent);
    async function load(target, accept) {
      for (let hop = 0; hop < 8; hop++) {
        if (++count > 160) throw Error("Request limit");
        const upstream = await fetch(target, {
          dispatcher,
          signal,
          redirect: "manual",
          headers: {
            accept,
            "user-agent": agent,
            "accept-language": "en-US,en;q=0.9",
          },
        });
        const location = upstream.headers.get("location");
        if (!location || ![301, 302, 303, 307, 308].includes(upstream.status))
          return { target, upstream };
        await upstream.body?.cancel();
        target = publicURL(new URL(location, target));
      }
      throw Error("Too many redirects");
    }
    // Navigate at the final origin, so relative styles, images and links resolve correctly.
    const documentRequest = await load(
      url,
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    );
    let first = true;
    await context.route("**/*", async (route) => {
      const request = route.request();
      try {
        if (
          request.method() !== "GET" ||
          ["media", "eventsource", "websocket"].includes(request.resourceType())
        )
          throw Error();
        const { upstream } = first
          ? documentRequest
          : await load(
              publicURL(request.url()),
              request.headers().accept || "*/*",
            );
        first = false;
        const chunks = [];
        for await (const chunk of upstream.body ?? []) {
          bytes += chunk.length;
          if (bytes > 28 * 1024 * 1024) throw Error("Page too large");
          chunks.push(chunk);
        }
        const headers = {};
        for (const name of [
          "content-type",
          "location",
          "access-control-allow-origin",
          "content-security-policy",
          "x-frame-options",
          "x-content-type-options",
        ]) {
          const value = upstream.headers.get(name);
          if (value) headers[name] = value;
        }
        await route.fulfill({
          status: upstream.status,
          headers,
          body: Buffer.concat(chunks),
        });
      } catch {
        await route.abort().catch(() => {});
      }
    });
    const response = await page.goto(documentRequest.target.href, {
      waitUntil: "domcontentloaded",
      timeout: 14500,
    });
    if (!response?.ok()) throw Error("Site unavailable");
    await page.waitForLoadState("load", { timeout: 2600 }).catch(() => {});
    await page.waitForTimeout(380);
    const finalURL = publicURL(page.url()).href;
    const embeddable = allowsFrame(finalURL, response);
    const height = await page.evaluate(() =>
      Math.max(546, Math.min(3600, document.documentElement.scrollHeight)),
    );
    // Match viewport-relative styling and link geometry in the live frame.
    if (embeddable) await page.setViewportSize({ width: 900, height });
    const layout = await page.evaluate(readLayout, height);
    const image = await page.screenshot({
      type: "jpeg",
      quality: 94,
      animations: "disabled",
      clip: { x: 0, y: 0, width: 900, height: layout.height },
      fullPage: true,
      timeout: 5000,
    });
    return {
      url: finalURL,
      // The browser still enforces the live response's own framing policy.
      embeddable,
      links: layout.links,
      image: image.toString("base64"),
    };
  } finally {
    signal.removeEventListener("abort", stop);
    await Promise.allSettled([browser.close(), dispatcher.destroy()]);
  }
}

export function mount(server) {
  let active = 0;
  server.middlewares.use("/__paper/capture", async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    function fail(status, message) {
      res.statusCode = status;
      res.end(JSON.stringify({ message }));
    }
    const host = req.headers.host;
    if (
      req.method !== "POST" ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
      req.headers.origin !== "http://" + host ||
      req.headers["x-paper"] !== "capture"
    )
      return fail(403, "Open the local preview to load websites.");
    if (active >= 2)
      return fail(429, "A page is still loading. Try again shortly.");
    let url;
    try {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 4096) throw Error();
      }
      url = publicURL(raw);
    } catch {
      return fail(400, "Enter a public HTTP or HTTPS address.");
    }
    active++;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 22000);
    res.on("close", () => controller.abort());
    try {
      const result = await capture(url, controller.signal);
      res.end(JSON.stringify(result));
    } catch {
      fail(
        502,
        "Couldn’t load this site. Check the address or try another public page.",
      );
    } finally {
      clearTimeout(timer);
      active--;
    }
  });
}
