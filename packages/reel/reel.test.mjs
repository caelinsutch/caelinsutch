import assert from "node:assert/strict";
import test from "node:test";
import { beatGrid, cursor, sequence, progress, mix, spring } from "./index.ts";
test("clamp, seek and cut at exact frame boundaries", () => {
	assert.equal(progress(0, 1, 0.2, spring), 0);
	assert.equal(progress(1.2, 1, 0.2, spring), 1);
	assert.equal(progress(1, 1, 0), 1);
	assert.equal(mix(20, 40, progress(1, 0, 2)), 30);
});
test("a curved approach rests on target during a click", () => {
	const sample = cursor(
		{ x: 0, y: 0 },
		[{ start: 0, duration: 0.5, x: 100, y: 0, bend: -20 }],
		[0.65],
	);
	assert.ok(sample(0.22).y < 0);
	assert.deepEqual(sample(0.65), { x: 100, y: 0, pressure: 1 });
	assert.deepEqual(sample(1), { x: 100, y: 0, pressure: 0 });
	assert.equal(sample(0.5).x, 100);
});
test("the slider and cursor take the same path regardless of frame rate", () => {
	const sample = cursor({ x: 5, y: 3 }, [{ start: 0.1, duration: 0.6, x: 305, y: 3, drag: true }]);
	for (let i = 6; i <= 42; i++) {
		const t = i / 60;
		assert.equal(sample(t).x, mix(5, 305, progress(t, 0.1, 0.6)));
		assert.equal(sample(t).y, 3);
		assert.equal(sample(t).pressure, 1);
	}
	assert.throws(
		() =>
			cursor({ x: 0, y: 0 }, [
				{ start: 0, duration: 2, x: 0, y: 2 },
				{ start: 1, duration: 1, x: 1, y: 2 },
			]),
		RangeError,
	);
});
test("a sequence offsets the poster and wraps through the same frame", () => {
	const reel = sequence(
		[
			[1, "search"],
			[2, "results"],
		],
		0.5,
	);
	assert.deepEqual(reel.sample(0.5), { scene: "results", time: 0 });
	assert.deepEqual(reel.sample(0), reel.sample(reel.duration));
	assert.deepEqual(reel.sample(-1), { scene: "results", time: 1.5 });
	assert.throws(() => sequence([]), RangeError);
});

test("beats, subdivisions and bars share the render clock", () => {
	const grid = beatGrid(120, 60);
	assert.equal(grid.beat(1.5), 0.75);
	assert.equal(grid.bar(7), 14);
	assert.equal(grid.frame(28), 840);
	assert.equal(beatGrid(123, 30, 3).frame(123), 1800);
	assert.equal(beatGrid(90, 24, 3).bar(1), 2);
	assert.throws(() => beatGrid(0, 60), RangeError);
	assert.throws(() => beatGrid(120, Number.NaN), RangeError);
	assert.throws(() => beatGrid(120, 60, 1.5), RangeError);
});
