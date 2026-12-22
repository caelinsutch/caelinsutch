import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
const server = await createServer({ server: { port: 5202, hmr: false } });
await server.listen();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(6000);
  p.on("pageerror", console.error);
  await p.goto(server.resolvedUrls.local[0]);
  const bar = p.locator("#location");
  const retry = p
    .frameLocator('iframe[title="Website snapshot"]')
    .getByRole("button", { name: "Try again" });
  let count = 0;
  await p.route("**/__paper/capture", async (route) => {
    assert.equal(route.request().postData(), "https://lost.example/");
    count++;
    await route.fulfill({ status: 502, json: { message: "Unavailable" } });
  });
  await bar.fill("https://lost.example/");
  await bar.press("Enter");
  await retry.waitFor();
  await p.screenshot({
    path: "/tmp/tear-error.png",
    clip: { x: 244, y: 130, width: 952, height: 650 },
  });
  await retry.click();
  await p.waitForSelector("#address:not([aria-busy])");
  assert.equal(count, 2);
  await p.locator("#back").click();
  assert.match(await bar.inputValue(), /wikipedia/);
  await p.locator("#forward").click();
  await retry.waitFor();
  for (let i = 0; i < 3; i++) {
    const x = i % 2 === 0 ? 1159 : 285;
    await p.mouse.move(x, 733);
    await p.mouse.down();
    await p.mouse.move(x, 490, { steps: 5 });
    await p.waitForTimeout(250);
    await p.waitForSelector(".torn", { state: "attached" });
    await p.screenshot({ path: "/tmp/tear-" + i + ".jpg" });
    await p.mouse.move(x, 215, { steps: 4 });
    await p.mouse.move(i % 2 === 0 ? 430 : 1050, 345, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(650);
  }
} finally {
  await browser.close();
  await server.close();
}
