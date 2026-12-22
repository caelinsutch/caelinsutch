import puppeteer from "@cloudflare/puppeteer";
import { publicURL, allowsFrame, readLayout } from "./capture-shared.mjs";

function reply(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function capture(binding, url) {
  const browser = await puppeteer.launch(binding);
  const timer = setTimeout(() => void browser.close().catch(() => {}), 22000);
  try {
    const page = await browser.newPage();
    const viewport = { width: 900, height: 546, deviceScaleFactor: 2 };
    await page.setViewport(viewport);
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    let count = 0;
    page.on("request", (request) => {
      let allowed = false;
      try {
        if (
          ++count <= 160 &&
          request.method() === "GET" &&
          request.resourceType() !== "media"
        ) {
          publicURL(request.url());
          allowed = true;
        }
      } catch {
        /* Block non-public URLs, including redirects. */
      }
      void (allowed ? request.continue() : request.abort()).catch(() => {});
    });
    const response = await page.goto(url.href, {
      waitUntil: "domcontentloaded",
      timeout: 14500,
    });
    if (!response?.ok()) throw Error("Site unavailable");
    await page
      .waitForNetworkIdle({ idleTime: 400, timeout: 3000 })
      .catch(() => {});
    const finalURL = publicURL(page.url()).href;
    const embeddable = allowsFrame(finalURL, response);
    const height = await page.evaluate(() =>
      Math.max(546, Math.min(3600, document.documentElement.scrollHeight)),
    );
    if (embeddable) await page.setViewport({ ...viewport, height });
    const { links } = await page.evaluate(readLayout, height);
    const image = await page.screenshot({
      type: "jpeg",
      encoding: "base64",
      quality: 94,
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: 900, height },
    });
    return { url: finalURL, links, embeddable, image };
  } finally {
    clearTimeout(timer);
    await browser.close().catch(() => {});
  }
}
export default {
  async fetch(request, env) {
    const target = new URL(request.url);
    if (target.pathname !== "/__paper/capture")
      return env.ASSETS.fetch(request);
    if (
      request.method !== "POST" ||
      request.headers.get("Origin") !== target.origin ||
      request.headers.get("X-Paper") !== "capture"
    )
      return reply({ message: "Invalid capture request" }, 403);
    let url;
    try {
      if (Number(request.headers.get("Content-Length") ?? Infinity) > 4096)
        throw Error();
      url = publicURL(await request.text());
    } catch {
      return reply({ message: "Enter a public website address." }, 400);
    }
    const { success } = await env.CAPTURES.limit({
      key: request.headers.get("CF-Connecting-IP") || "local",
    });
    if (!success) return reply({ message: "Try again shortly." }, 429);
    try {
      return reply(await capture(env.BROWSER, url));
    } catch {
      return reply({ message: "Couldn’t load this site." }, 502);
    }
  },
};
