import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import postcss from "postcss";

// Oxlint handles scripts and JSX. Check the Astro markup and styles it skips.
const root = process.cwd();
const app = root.includes("/apps/");
const source = "src";
const literalColor =
	/#[a-f\d]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab)\(|\b(?:black|white|red|blue|gray|grey)\b/i;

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
	if (root.endsWith("/ui") && name === "theme.css") {
		continue;
	}
	const sheets = name.endsWith(".css")
		? [text]
		: Array.from(text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g), (match) => match[1]);
	for (const css of sheets) {
		postcss.parse(css, { from: file }).walkDecls(({ prop, value, source: location }) => {
			if (app && /var\(--(?:caelin-(?:ink|orange|paper)|neutral-\d+|white|black)\b/.test(value)) {
				report(file, location.start.line, "Use a semantic color token for " + prop);
			}
			if (literalColor.test(value.replaceAll(/url\([^)]*\)/g, ""))) {
				report(file, location.start.line, "Use a shared color token for " + prop);
			}
			if (
				/^(?:font-family|font-size)$/.test(prop) &&
				!/var\(--|^(?:inherit|[.\d]+em)$/.test(value)
			) {
				report(file, location.start.line, "Use the shared type ramp for " + prop);
			}
		});
	}
}
