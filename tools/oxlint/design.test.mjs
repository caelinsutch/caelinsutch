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

for (const dir of ["packages/ui", "apps/web"]) {
	await test(dir + " enforces tokens and shared icons in CSS, Astro and JSX", () => {
		const root = mkdtempSync(join(tmpdir(), "design-tokens-"));
		const cwd = join(root, dir);
		const file = (name, content) => writeFileSync(join(cwd, "src", name), content);
		const checkStyles = () =>
			spawnSync(process.execPath, [resolve("tools/oxlint/styles.mjs")], { cwd, encoding: "utf8" });
		const checkScript = () =>
			spawnSync(resolve("node_modules/.bin/oxlint"), ["-c", resolve("oxlint.config.ts"), "src"], {
				cwd,
				encoding: "utf8",
			});
		try {
			mkdirSync(join(cwd, "src"), { recursive: true });
			file("theme.css", ":root { --neutral-700: #404040; --spacing-2: 8px; }");
			const source = checkStyles();
			assert.equal(source.status, dir === "packages/ui" ? 0 : 1, source.stderr);
			file("theme.css", "");
			file(
				"fixture.d.ts",
				`declare module "react/jsx-runtime" {
                export namespace JSX {
                    type Element = object;
                    interface IntrinsicElements {div: unknown; svg: unknown; p: unknown; span: unknown}
                }
            }
            declare module "@caelinsutch/ui/icons" {export function More(): object}`,
			);
			file(
				"example.css",
				`.example {
				color: var(--red-600);
				background: color-mix(in srgb, var(--text-primary) 50%, transparent);
				padding: 0 12px;
				gap: var(--spacing-nonexistent);
				border-radius: 6px;
				transition: opacity 160ms;
			}`,
			);
			file(
				"example.astro",
				'<div style="margin: -4px"></div>\n<style>p {color:var(--caelin-ink)}</style>',
			);
			const bad = checkStyles();
			assert.equal(bad.status, 1);
			for (const issue of [
				"semantic color token",
				"shared color token",
				"spacing token",
				"radius token",
				"motion token",
				"unknown --spacing-nonexistent",
				"example.astro:1",
				"example.astro:2",
			]) {
				assert.ok(bad.stderr.includes(issue), bad.stderr);
			}
			file(
				"example.css",
				`.example {color:var(--text-primary);padding:0 var(--spacing-3);margin:auto;gap:clamp(0px,2vw,var(--spacing-3));border-radius:50%;transition:opacity var(--duration-fast);animation-delay:0s;background:url("/red.svg#abc");}`,
			);
			file("example.astro", '<div style="color:currentColor"></div>');
			const good = checkStyles();
			assert.equal(good.status, 0, good.stderr);
			file(
				"example.tsx",
				`export const bad = {
				backgroundColor:{default:"var(--background-primary)",":hover":"var(--neutral-500)"},
				"border-color": {":focus-visible":"#abc"},
				paddingInline:12,
				rowGap:"var(--spacing-nonexistent)",
				marginLeft:-8,
				borderRadius:"calc(4px + var(--spacing-1))",
				transition:"opacity .2s"
			};`,
			);
			const script = checkScript();
			assert.equal(script.status, 1);
			for (const issue of [
				"semantic color token",
				"shared color token",
				"spacing token",
				"radius token",
				"motion token",
				"unknown --spacing-nonexistent",
			]) {
				assert.ok(script.stdout.includes(issue), script.stdout);
			}
			file(
				"example.tsx",
				`export const good={color:{default:"var(--text-primary)",":hover":"var(--interactive-accent)"},padding:0,marginLeft:"calc(-1 * var(--spacing-2))",borderRadius:"var(--radius-field)",transition:"var(--control-transition)",width:24};`,
			);
			const valid = checkScript();
			assert.equal(valid.status, 0, valid.stdout);
			file(
				"example.tsx",
				'import {Arrow} from "lucide-react"; export const lazy=import("@iconify/react"); export const style={content:"×"}; export const bad=<div><svg/><span>→</span>{true && "…"}</div>',
			);
			const icons = checkScript();
			assert.equal(icons.status, 1);
			assert.equal(icons.stdout.match(/shared-icons/g)?.length, 6, icons.stdout);
			file(
				"example.tsx",
				'import {More} from "@caelinsutch/ui/icons"; export const good=<div><More/><svg data-artwork="logo"/><p>Loading…</p></div>',
			);
			const shared = checkScript();
			assert.equal(shared.status, 0, shared.stdout);
			file("example.astro", '<span>×</span><svg/><style>.add::before{content:"+"}</style>');
			const markup = checkStyles();
			assert.equal(markup.stderr.match(/Use an SVG icon/g)?.length, 3, markup.stderr);
			const frontmatter = '---\nimport { More as Dots } from "@caelinsutch/ui/icons";\n---\n';
			file("example.astro", frontmatter + '<Dots size={18}/><Dots size="tiny"/><Dots width="16"/>');
			assert.equal(checkStyles().stderr.match(/named icon size/g)?.length, 3);
			file(
				"example.astro",
				frontmatter +
					'<Dots size="compact"/><span>Loading…</span><svg data-artwork="illustration"/>',
			);
			assert.equal(checkStyles().status, 0);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});
}
