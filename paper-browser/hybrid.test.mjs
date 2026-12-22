import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "vite";
const sites = process.argv.slice(2);
if (!sites.length)
  sites.push(
    "www.wikipedia.org",
    "example.com",
    "http://info.cern.ch/",
    "www.iana.org/help/example-domains",
    "news.ycombinator.com",
    "github.com",
    "www.python.org",
    "developer.mozilla.org/en-US/docs/Web/HTML",
    "www.ietf.org",
    "neverssl.com",
    "www.berkshirehathaway.com",
    "www.apple.com",
    "www.google.com",
    "www.rfc-editor.org/rfc/rfc9110.html",
  );
const server = await createServer({ server: { port: 5201, hmr: false } });
await server.listen();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const site of sites) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    p.setDefaultTimeout(4500);
    try {
      await p.goto(server.resolvedUrls.local[0]);
      const address = p.locator("#location"),
        mode = p.locator("#mode");
      await address.fill(site.includes("://") ? site : "https://" + site);
      await address.press("Enter");
      await p.waitForSelector("#address:not([aria-busy])", { timeout: 26000 });
      assert.equal(
        await p.locator("output").textContent(),
        "",
        "capture failed",
      );
      await p.waitForFunction(
        () =>
          ["Live", "Snapshot"].includes(
            document.querySelector("#mode").dataset.mode,
          ),
        null,
        { timeout: 11000 },
      );
      const label = await mode.getAttribute("data-mode");
      const web = p.frameLocator('iframe[title="Website snapshot"]');
      const photo = web.locator("img");
      const height = await photo.evaluate((i) => i.naturalHeight / 2);
      assert(height >= 546);
      const file = "/tmp/paper-" + new URL(await address.inputValue()).hostname;
      if (label === "Live") {
        const live = web.frameLocator("iframe");
        const body = await live.locator("body").innerText();
        assert(
          body.trim().length > 20 && !body.includes("refused to connect"),
          "empty live frame",
        );
        if (site === "www.wikipedia.org") {
          const field = live.locator("#searchInput");
          await field.click();
          await p.keyboard.type("paper");
          assert.equal(await field.inputValue(), "paper");
        }
      }
      await p.mouse.move(710, 390);
      const offset = () =>
        photo.evaluate((i) => i.ownerDocument.defaultView.scrollY);
      if (height > 650) {
        await p.mouse.wheel(0, 214);
        await p.waitForFunction(
          () =>
            document.querySelector('iframe[title="Website snapshot"]')
              .contentWindow.scrollY > 50,
        );
      }
      await p.waitForTimeout(350);
      const y = await offset();
      await p.screenshot({ path: file + ".jpg" });
      if (label === "Live") {
        await mode.click();
        assert.equal(await mode.getAttribute("data-mode"), "Snapshot");
        assert.equal(await offset(), y);
        await p.screenshot({ path: file + "-still.jpg" });
        await mode.click();
        await p.waitForFunction(
          () => document.querySelector("#mode").dataset.mode === "Live",
          null,
          { timeout: 10500 },
        );
        assert.equal(await offset(), y);
      }
      await p.mouse.move(1159, 733);
      await p.mouse.down();
      await p.mouse.move(1159, 473, { steps: 3 });
      await p.waitForSelector(".torn", { state: "attached" });
      await p.mouse.move(1159, 221, { steps: 3 });
      await p.mouse.up();
      assert.match(await address.inputValue(), /wikipedia|apple|github/);
      assert.equal(await web.locator("iframe").count(), 0);
      console.log(site, label, "scroll", y, "tear OK");
    } catch (e) {
      console.log(
        site,
        await p
          .locator("#mode")
          .getAttribute("data-mode")
          .catch(() => ""),
        e.message.slice(0, 160),
      );
      process.exitCode = 1;
    } finally {
      await p.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
