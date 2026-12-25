import { iconSizes } from "../../packages/ui/src/icon-sizes.ts";
import { iconGlyph, iconMessage, iconLibrary } from "./icons.ts";
import { tokenIssue } from "./tokens.ts";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import postcss from "postcss";

// Oxlint handles scripts and JSX. Check the Astro markup and styles it skips.
const root = process.cwd();
const app = root.includes("/apps/");
const source = "src";
function report(file, line, message) {
	process.stderr.write(`${relative(root, file)}:${line}: ${message}\n`);
	process.exitCode = 1;
}

for (const name of readdirSync(source, { recursive: true })) {
	const file = join(root, source, name);
	if (!/\.(css|astro|html)$/.test(file)) {
		continue;
	}
	const text = readFileSync(file, "utf8");
	if (/\.(astro|html)$/.test(name) && app) {
		for (const image of text.matchAll(/<img\b[^>]*>/gi)) {
			if (!/\salt\s*=/i.test(image[0])) {
				report(
					file,
					text.slice(0, image.index).split("\n").length,
					"Images need alt text or an empty alt for decoration.",
				);
			}
		}
		for (const match of text.matchAll(/<(button|input|select|textarea)\b/g)) {
			report(file, text.slice(0, match.index).split("\n").length, "Use @caelinsutch/ui controls.");
		}
	}
	if (/\.(astro|html)$/.test(name)) {
		const lineAt = (index) => text.slice(0, index).split("\n").length;
		// Astro templates aren't covered by the JSX type checker. Check static props on imported icons.
		const icons = new Set();
		for (const [, bindings] of text.matchAll(
			/import\s*\{([^{}]+)\}\s*from\s*["'](?:@caelinsutch\/ui\/icons|(?:\.\.\/|\.\/)+streamline)["']/g,
		)) {
			for (const binding of bindings.split(",")) {
				icons.add(
					binding
						.trim()
						.split(/\s+as\s+/)
						.at(-1),
				);
			}
		}
		for (const tag of text.matchAll(/<([A-Z]\w*)\b([^>]*)>/g)) {
			if (!icons.has(tag[1])) {
				continue;
			}
			for (const [, prop, value] of tag[2].matchAll(
				/\s(size|width|height)\s*=\s*\{?\s*(["'][^"']*["']|[\d.]+)/g,
			)) {
				if (prop !== "size" || !Object.hasOwn(iconSizes, value.replaceAll(/["']/g, ""))) {
					report(file, lineAt(tag.index), "Use a named icon size from @caelinsutch/ui/icons.");
				}
			}
		}
		if (!(root.endsWith("/packages/ui") && name === "Icons.astro")) {
			for (const match of text.matchAll(/<svg\b[^>]*>/gi)) {
				if (!/\sdata-artwork=["'](?:logo|illustration)["']/.test(match[0])) {
					report(file, lineAt(match.index), iconMessage);
				}
			}
		}
		for (const match of text.matchAll(/>\s*([^<>{}]+?)\s*</g)) {
			if (iconGlyph(match[1])) {
				report(file, lineAt(match.index), iconMessage);
			}
		}
		for (const match of text.matchAll(
			/\b(?:from\s+|(?:import|require)\s*\(\s*)["']([^"']+)["']/g,
		)) {
			if (iconLibrary.test(match[1])) {
				report(file, lineAt(match.index), iconMessage);
			}
		}
	}
	if (root.endsWith("/packages/ui") && name === "theme.css") {
		continue;
	}
	function check(css, offset) {
		postcss.parse(css, { from: file }).walkDecls(({ prop, value, source: location }) => {
			if (prop === "content" && iconGlyph(value.replaceAll(/^["']|["']$/g, ""))) {
				report(file, offset + location.start.line, iconMessage);
			}
			const kind = tokenIssue(prop, value);
			if (kind) {
				report(file, offset + location.start.line, "Use a " + kind + " for " + prop);
			}
		});
	}
	if (name.endsWith(".css")) {
		check(text, 0);
		continue;
	}
	for (const match of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
		check(match[1], text.slice(0, match.index).split("\n").length - 1);
	}
	for (const match of text.matchAll(/\sstyle\s*=\s*(["'])(.*?)\1/gs)) {
		check("a{" + match[2] + "}", text.slice(0, match.index).split("\n").length - 1);
	}
}
