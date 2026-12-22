import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "vite";
const server = await createServer({ server: { port: 5199 } });
await server.listen();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", console.error);
  await p.goto(server.resolvedUrls.local[0]);
  const address = p.getByRole("textbox", { name: "Address" });
  async function go(url) {
    await address.fill(url);
    await address.press("Enter");
    await p.waitForSelector("#address:not([aria-busy])", { timeout: 25000 });
    console.log(
      await address.inputValue(),
      await p.locator("output").textContent(),
    );
  }
  await go("http://127.0.0.1/");
  const errorPage = p.frameLocator('iframe[title="Website snapshot"]');
  assert.match(await errorPage.locator("img").getAttribute("alt"), /public/);
  await p.locator("#back").click();
  assert.match(await address.inputValue(), /wikipedia/);
  await go("www.wikipedia.org");
  const web = p.frameLocator('iframe[title="Website snapshot"]');
  await web.locator("img").waitFor({ timeout: 3000 });
  assert((await web.locator("a").count()) > 2);
  await p.screenshot({ path: "/tmp/website.jpg" });
  await p.mouse.move(710, 390);
  await p.mouse.wheel(0, 214);
  await p.waitForFunction(
    () =>
      document.querySelector('iframe[title="Website snapshot"]').contentWindow
        .scrollY > 100,
  );
  await p.mouse.move(1159, 733);
  await p.mouse.down();
  await p.mouse.move(1159, 473, { steps: 3 });
  await p.waitForTimeout(320);
  assert(await p.locator(".torn").count());
  await p.screenshot({ path: "/tmp/sitefold.jpg" });
  await p.mouse.move(1159, 221, { steps: 3 });
  await p.mouse.up();
  assert.match(await address.inputValue(), /apple/);
  await p.keyboard.press("r");
  await go("https://example.com/");
  await p.waitForFunction(
    () => document.querySelector("#mode").dataset.mode === "Live",
  );
  await web.locator("a").first().click();
  await p.waitForSelector("#address:not([aria-busy])", { timeout: 25000 });
  console.log(
    await address.inputValue(),
    await p.locator("output").textContent(),
  );
  assert.equal(await p.locator("output").textContent(), "");
  assert.match(await address.inputValue(), /iana.org/);
  assert.equal(await p.locator("#mode").getAttribute("data-mode"), "Snapshot");
  await go("http://127.0.0.1/");
  assert(await web.getByRole("button", { name: "Try again" }).isVisible());
  await p.locator("#back").click();
  assert.match(await address.inputValue(), /iana.org/);
  assert(await web.locator("img").isVisible());
  await p.locator("#back").click();
  assert.match(await address.inputValue(), /example.com/);
} finally {
  await browser.close();
  await server.close();
}
