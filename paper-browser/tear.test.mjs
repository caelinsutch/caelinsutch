import test from "node:test";
import assert from "node:assert/strict";
import { seamProgress } from "./tear.ts";
for (const side of [-1, 1]) {
  test(
    "Tear releases vertically, diagonally and sideways from side " + side,
    () => {
      for (const w of [340, 580, 900]) {
        const h = (w * 546) / 900;
        const pull = (dx, dy, n = 0) =>
          seamProgress(n, side, -side * w * dx, -h * dy, w, h, 120);
        assert.equal(pull(0.06, 0.05), 0);
        assert.equal(pull(0, 0.85), 48);
        assert.equal(pull(0.46, 0.73), 48);
        assert.equal(pull(0.72, 0), 48);
        const partial = pull(0.31, 0.31);
        assert(partial > 0 && partial < 48);
        assert.equal(pull(0, 0, partial), partial);
        assert.equal(pull(-0.05, -0.02, partial), partial);
        assert.equal(pull(0.41, 0, partial), 48);
        assert.equal(pull(0, 0.48, partial), 48);
        assert.equal(pull(0.1, 0, 47), 48);
      }
    },
  );
}

test("downward pulls adapt to the available desk, including a regrab", () => {
  for (const side of [-1, 1]) {
    for (const margin of [32, 64, 120, 165, 400]) {
      const down = (dy, initial = 0) =>
        seamProgress(initial, side, 0, dy, 900, 546, margin);
      assert.equal(down(4), 0);
      const partial = down(Math.min(68, margin * 0.43));
      assert(partial > 0 && partial < 48);
      assert.equal(down(margin * 0.81), 48);
      assert.equal(down(margin * 0.5, partial), 48);
    }
  }
});
