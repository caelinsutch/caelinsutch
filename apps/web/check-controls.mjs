import { existsSync, readFileSync } from "node:fs";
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

// These affordances must survive a blocked or unsupported JavaScript bundle.
const home = read("index.html");
// Duplicate font URLs cost a second download. Only preload the faces in the intro.
const fonts = Array.from(
	home.matchAll(/<link [^>]*as="font"[^>]*href="([^"]+)"/g),
	(match) => match[1],
);
if (new Set(fonts).size !== 2 || fonts.some((url) => !home.includes(`url(${url})`))) {
	throw new Error("Homepage font preloads must match both inline font faces");
}
for (const [, src] of home.matchAll(/<script type="module" src="([^"]+)"/g)) {
	for (const [, file] of read(src).matchAll(/from["']\.\/([^"']+\.js)["']/g)) {
		if (!home.includes(`rel="modulepreload" href="/_astro/${file}"`)) {
			throw new Error("Missing preload for " + file);
		}
	}
}
if (!/<details\b[^>]*class="archive"[^>]*>\s*<summary>/.test(home)) {
	throw new Error("The writing archive needs a native disclosure before hydration");
}
const controls = home.match(/<(?:a|button)\b[^>]*>/g) ?? [];
for (const name of ["zoom", "slide", "experiment-card"]) {
	const links = controls.filter((tag) =>
		/class="([^"]*)"/.exec(tag)?.[1].split(" ").includes(name),
	);
	if (!links.length || links.some((tag) => !tag.startsWith("<a ") || !tag.includes('href="'))) {
		throw new Error("Missing native media link for " + name);
	}
}
for (const [, slug] of home.matchAll(/data-experiment="([\w-]+)"/g)) {
	const page = read("experiments/" + slug + "/index.html");
	const path = "experiments/" + slug + ".mp4";
	if (
		!existsSync(join(assets, path)) ||
		!page.includes('id="scene-fallback"') ||
		!page.includes('src="/' + path + '"') ||
		!home.includes('href="/experiments/' + slug + '/"')
	) {
		throw new Error("Missing recorded alternative for " + slug);
	}
}

const index = read("llms.txt");
for (const [, path] of home.matchAll(/href="(\/blog\/[^"]+|\/experiments\/[\w-]+\/)"/g)) {
	if (!index.includes("](https://caelinsutch.com" + path + ")")) {
		throw new Error("Missing page in llms.txt: " + path);
	}
}
