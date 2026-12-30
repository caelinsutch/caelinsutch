import { readFileSync } from "node:fs";
import worker from "./src/worker.ts";
import { entries, url } from "./src/entries.ts";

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
const pagination = read("pagination/").match(/<nav[^>]*data-slot="pagination".*?<\/nav>/s)?.[0];
if (pagination?.match(/<svg\b/g)?.length !== 4) {
	throw new Error("Pagination must render both chevrons and both gap icons before hydration.");
}
for (const { slug, group } of entries) {
	const legacy = new URL("/?entry=" + slug + "&theme=dark", "https://ui.caelinsutch.com");
	const response = await worker.fetch(new Request(legacy), {
		ASSETS: { fetch: async () => new Response() },
	});
	const destination = new URL(url(slug) + "?theme=dark", legacy);
	if (response.status !== 301 || response.headers.get("location") !== destination.href) {
		throw new Error("Incorrect legacy gallery redirect for " + slug);
	}
	for (const path of [slug + "/", "dev/components/" + slug + "/"]) {
		const html = read(path);
		if (html.includes('aria-label="Preview width"')) {
			throw new Error("Unexpected width slider in " + path);
		}
		if (
			!html.includes('id="preview"') ||
			html.includes("<iframe") ||
			(group === "Foundations" && html.includes("<astro-island"))
		) {
			throw new Error("Unexpected gallery build for " + path);
		}
	}
}

// Require the shared field contract in each example, including non-default states.
// StyleX class names may change between builds, so check the surface metadata.
const examples = {
	input: "input",
	"phone-field": "input",
	select: "select",
	"combobox-select": "group",
	"currency-input": "group",
	"number-stepper": "group",
};
for (const [slug, kind] of Object.entries(examples)) {
	const html = read(slug + "/");
	const surfaces = html.match(/<[^>]+data-field-surface="[^"]+"[^>]*>/g) ?? [];
	for (const state of ["default", "invalid", "disabled"]) {
		if (
			!surfaces.some(
				(tag) =>
					tag.includes('data-field-surface="' + kind + '"') &&
					tag.includes('data-field-state="' + state + '"') &&
					tag.includes('class="'),
			)
		) {
			throw new Error("Missing shared " + state + " field surface in " + slug);
		}
	}
}
