import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { createServer } from "vite";
const server = await createServer({ server: { port: 5196 } });
await server.listen();
try {
  for (const engine of [webkit, chromium]) {
    const b = await engine.launch(
      engine === chromium ? { args: ["--enable-unsafe-swiftshader"] } : {},
    );
    try {
      const p = await b.newPage({
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 2,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e));
      await p.goto(server.resolvedUrls.local[0]);
      await p.waitForFunction(
        () =>
          document.querySelector("#location")?.value ===
          "https://www.wikipedia.org/",
      );
      await p.waitForTimeout(300);
      const box = await p.locator("section").boundingBox();
      const left = box.x + 16,
        right = box.x + box.width - 16,
        bottom = box.y + box.height - 16;
      const m = p.mouse;
      const state = () =>
        p.evaluate(() => [
          document.body.className,
          document.querySelector("#location").value,
        ]);
      const torn = async () =>
        await p.waitForFunction(
          () =>
            document.querySelector("#location").value ===
            "https://www.apple.com/",
          null,
          { timeout: 10000 },
        );
      const reset = async () => {
        await p.keyboard.press("r");
        await p.waitForTimeout(300);
      };
      await m.move(600, 400);
      await m.wheel(0, 180);
      await p.waitForFunction(
        () =>
          document.querySelector("iframe[title=Wikipedia]").contentWindow
            .scrollY > 0,
      );
      console.log(engine.name(), "scroll", await state());
      await m.move(right, bottom);
      await m.down();
      await m.move(480, 300, { steps: 4 });
      await m.up();
      await torn();
      console.log(engine.name(), "drag", await state());
      await reset();
      for (const edge of [left, right]) {
        await m.click(edge, bottom);
        await m.move(600, 310, { steps: 3 });
        assert.deepEqual(await state(), ["", "https://www.wikipedia.org/"]);
        await m.move(edge, bottom);
        await m.wheel(0, 420);
        await m.wheel(0, -420);
        await p.waitForTimeout(300);
        assert.deepEqual(await state(), ["", "https://www.wikipedia.org/"]);
      }
      console.log(engine.name(), "tap and wheel leave the sheet attached");
      assert.deepEqual(errors, []);
    } finally {
      await b.close();
    }
  }
} finally {
  await server.close();
}
