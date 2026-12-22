import { readFileSync } from "node:fs";
import { join } from "node:path";

// Exercise the rendered assets, since lint cannot detect missing StyleX output.
const assets = ".cloudflare/output/v1/workers/default/assets";
const read = (path) => readFileSync(join(assets, path), "utf8");
for (const scene of ["finger-people", "leaves", "microclimate"]) {
	const page = read("experiments/" + scene + "/index.html");
	const css =
		page +
		Array.from(page.matchAll(/<link rel="stylesheet" href="([^"]+)"/g), (match) =>
			read(match[1]),
		).join("\n");
	if (
		!css.includes("height: var(--button-compact)") &&
		!css.includes("height:var(--button-compact)")
	) {
		throw new Error("Missing shared button styles on " + scene);
	}
}
