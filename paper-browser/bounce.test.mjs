import assert from "node:assert/strict";
import test from "node:test";
import { bounce, launch, rise, radius, magnification } from "./bounce.ts";
function toss(vx, vy, x = 720, y = 450) {
  const ball = {
    x,
    y,
    vx,
    vy,
    z: 0,
    vz: launch(Math.hypot(vx, vy), 900),
    spin: 0,
    bounce: 0,
  };
  let walls = 0,
    apex = 0;
  const peaks = [];
  for (let i = 0; i < 1200; i++) {
    bounce(ball, 1 / 120, 900, 0, 0, 1440, 900, (_, wall) => {
      if (wall) walls++;
      else {
        peaks.push(apex);
        apex = 0;
      }
    });
    apex = Math.max(apex, ball.z * rise);
    const r = radius * 900 * magnification(ball.z, 900) - 0.001;
    assert(ball.x >= r && ball.x <= 1440 - r);
    assert(ball.y - ball.z * rise >= r && ball.y - ball.z * rise <= 900 - r);
  }
  assert.equal(Math.hypot(ball.vx, ball.vy, ball.vz), 0);
  return { walls, peaks, ball };
}
test("Fast flicks cross the tray and rebound", () => {
  const { peaks, walls } = toss(2900, 0);
  assert(walls >= 2);
  assert(peaks[0] > 80 && peaks[1] > 24 && peaks[2] > 8);
});
test("A medium throw has diminishing bounces", () => {
  const { peaks } = toss(850, 0, 90);
  assert(peaks.length >= 3);
  assert(peaks[0] > peaks[1] && peaks[1] > peaks[2]);
});
test("A slow drop stays nearby", () => {
  const { peaks, ball } = toss(42, 0);
  assert.equal(peaks.length, 0);
  assert(ball.x < 745);
});
test("Edge and corner throws remain in view and settle", () => {
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    toss(Math.sin(a) * 3100, Math.cos(a) * 3100, 90, 82);
  }
});
