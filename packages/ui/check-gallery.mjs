import { readFileSync } from "node:fs";
import { entries } from "./src/entries.ts";

const read = (path) => readFileSync("dist/" + path + "index.html", "utf8");
const home = read("");
if (
	!home.includes("caelin-ink") ||
	!home.includes('class="swatch"') ||
	home.includes("<iframe") ||
	home.includes("<astro-island")
) {
	throw new Error("Colors must ship its swatches directly in static markup.");
}
for (const { slug, group } of entries) {
	for (const path of [slug + "/", "dev/components/" + slug + "/"]) {
		const html = read(path);
		if (
			!html.includes('id="preview"') ||
			html.includes("<iframe") ||
			(group === "Foundations" && html.includes("<astro-island"))
		) {
			throw new Error("Unexpected gallery build for " + path);
		}
	}
}
