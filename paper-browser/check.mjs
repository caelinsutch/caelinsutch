import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "vite";
const server = await createServer({ server: { port: 5195 } });
await server.listen();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  await p.goto(server.resolvedUrls.local[0] + "?field");
  await p.waitForSelector("iframe[title=structures]");
  const m = p.mouse;
  const wait = (t) => p.waitForTimeout(t);
  const bar = p.getByRole("textbox", { name: "Address" });
  const address = () => bar.inputValue();
  const drag = async (x, y, u, v) => {
    await m.move(x, y);
    await m.down();
    await m.move(u, v, { steps: 8 });
  };
  const shot = async (i) => {
    await wait(150);
    await p.screenshot({ path: "/tmp/p" + i + ".jpg" });
  };
  await wait(450);
  const custom = "Really any text? R & r / 123";
  await bar.click();
  await p.keyboard.type(custom);
  assert.equal(await address(), custom);
  await bar.press("Enter");
  assert.equal(await address(), custom);
  await bar.fill("cancel");
  await bar.press("Escape");
  assert.equal(await address(), custom);
  await bar.fill("https://field.press/weather/");
  await bar.press("Enter");
  assert.match(await address(), /weather/);
  await p.locator("#back").click();
  assert.equal(await address(), custom);
  await bar.fill("https://example.org/test?q=✓");
  await p.locator("header").click({ position: { x: 10, y: 5 } });
  assert.equal(await address(), "https://example.org/test?q=✓");
  await p.keyboard.press("r");
  assert.match(await address(), /structures/);
  await m.move(504, 380);
  await m.wheel(0, 211);
  await wait(200);
  const scroll = () => p.frames()[1].evaluate(() => scrollY);
  const y = await scroll();
  assert(y > 100);
  await drag(280, 733, 344, 660);
  await m.up();
  await p.locator("body:not(.torn)").waitFor();
  assert.equal(await scroll(), y);
  assert(!(await p.locator(".torn").count()));
  await drag(280, 733, 555, 479);
  await m.up();
  await wait(300);
  assert(await p.locator(".torn").count());
  await shot(4);
  await drag(495, 536, 1095, 454);
  await m.up();
  await wait(900);
  console.log(await address());
  assert.match(await address(), /weather/);
  await p.locator("#reset").click();
  await drag(1158, 732, 474, 371);
  await wait(220);
  await m.up();
  await wait(900);
  await shot(5);
  await m.move(525, 455);
  await m.down();
  await wait(1050);
  await shot(6);
  assert.equal(
    await p.evaluate(() => document.body.classList.contains("busy")),
    true,
  );
  await m.move(910, 410, { steps: 6 });
  await m.up();
  await wait(650);
  await shot(7);
  await p.keyboard.press("r");
  assert.match(await address(), /structures/);
  await p
    .frameLocator("[title=structures]")
    .getByText("Weather", { exact: true })
    .click();
  assert.match(await address(), /weather/);
  await p.locator("#back").click();
  assert.match(await address(), /structures/);
  await drag(1158, 732, 1090, 684);
  await p.keyboard.press("Escape");
  await m.up();
  await p.locator("body:not(.torn)").waitFor();
  assert(!(await p.locator(".torn").count()));
  await drag(1158, 732, 767, 488);
  await p.setViewportSize({ width: 1180, height: 800 });
  await m.up();
  await wait(400);
  assert(await p.locator(".torn").count());
  assert(!(await p.locator(".busy").count()));
  await p.keyboard.press("r");
  await p.locator("#next").click();
  await p.locator("#next").click();
  assert.match(await address(), /classifieds/);
  await shot(9);
  await p.locator("#next").click();
  assert.match(await address(), /structures/);
  for (const edge of ["left", "right"]) {
    const r = await p.locator("section").boundingBox();
    const x = edge === "left" ? r.x + 12 : r.x + r.width - 12;
    const y = r.y + r.height - 12;
    const margin = p.viewportSize().height - y;
    await m.move(x, y);
    await m.down();
    await m.move(x, y + 0.44 * margin, { steps: 3 });
    assert(await p.locator(".torn").count());
    if (edge === "left") {
      await m.up();
      await wait(350);
      await shot(16);
      await m.move(x, y);
      await m.down();
    }
    await m.move(x, y + 0.86 * margin, { steps: 3 });
    assert.match(await address(), /weather/);
    await m.up();
    await p.keyboard.press("r");
  }
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
  await server.close();
}
