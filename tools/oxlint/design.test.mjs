import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

await test("application lint rejects native controls and literal colors", () => {
	const root = mkdtempSync(join(tmpdir(), "ui-lint-"));
	const cwd = join(root, "apps/web");
	try {
		mkdirSync(join(cwd, "src"), { recursive: true });
		writeFileSync(
			join(cwd, "src/Fixture.tsx"),
			'export const fixture = <button aria-fake="true" style={{ color: "#ff0000" }}><img src="/image.png" /></button>;',
		);
		const lint = spawnSync(
			resolve("node_modules/.bin/oxlint"),
			["-c", resolve("oxlint.config.ts"), "src"],
			{ cwd, encoding: "utf8" },
		);
		assert.match(lint.stdout, /shared-controls/);
		assert.match(lint.stdout, /theme-values/);
		assert.match(lint.stdout, /alt-text/);
		assert.match(lint.stdout, /aria-props/);
		writeFileSync(
			join(cwd, "src/style.css"),
			".card { border: 1px solid #ccc; color:var(--neutral-700); font-size: 12px; }",
		);
		writeFileSync(join(cwd, "src/page.astro"), '<input /><img src="/a.png" />');
		const check = () =>
			spawnSync(process.execPath, [resolve("tools/oxlint/styles.mjs")], { cwd, encoding: "utf8" });
		writeFileSync(join(cwd, "src/view.html"), "<button>Menu</button>");
		const errors = check();
		assert.match(errors.stderr, /shared color token/);
		assert.match(errors.stderr, /semantic color token/);
		assert.match(errors.stderr, /Images need alt/);
		assert.match(errors.stderr, /shared type ramp/);
		assert.match(errors.stderr, /ui controls/);
		assert.match(errors.stderr, /view.html/);
		writeFileSync(join(cwd, "src/view.html"), "<canvas></canvas>");
		writeFileSync(
			join(cwd, "src/style.css"),
			".card { border: 1px solid var(--border-primary); font-size: var(--text-body-m); }",
		);
		writeFileSync(join(cwd, "src/page.astro"), "<Button />");
		assert.equal(check().status, 0);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
