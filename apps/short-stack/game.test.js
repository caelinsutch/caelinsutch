import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";

await test("the supported stack crosses mid-screen and keeps scoring beyond twelve", () => {
	const canvas = {
		clientWidth: 1040,
		clientHeight: 780,
		getContext: () => ({ setTransform() {} }),
	};
	const score = {};
	const context = createContext({
		document: {
			querySelector: (selector) =>
				selector === "canvas" ? canvas : selector === "#score" ? score : {},
			activeElement: { blur() {} },
		},
		window: {},
		performance,
		requestAnimationFrame() {},
		devicePixelRatio: 1,
		matchMedia: () => ({ matches: false }),
	});
	const run = (source) => runInContext(source, context);
	run(readFileSync("game/planck.min.js", "utf8"));
	run(readFileSync("game/index.html", "utf8").split("<script>").pop().split("</script>")[0]);
	run("Math.random=()=>0.5; startRound(); for(let i=0;i<1800;i++)update(1/120)");
	assert.equal(run("camera"), 0);
	assert.ok(run("stackTop>380"));
	run("for(let i=0;i<4200;i++)update(1/120)");
	assert.equal(run("state"), "play");
	assert.ok(run("points>24"));
	assert.equal(score.textContent, String(run("points")));
	assert.ok(run("Math.abs(stackTop+camera-380)<4"));
	assert.ok(run("drop.body.getPosition().y*unit<stackTop"));
	run("beginCalibration();startRound()");
	assert.equal(score.textContent, "0");
	assert.equal(run("camera"), 0);
});
