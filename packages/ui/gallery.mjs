import postcss from "postcss";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NotFound } from "./src/NotFound";
import { mkdirSync, cpSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { catalog } from "./src/catalog.ts";

const marketing = new Map([
	["faq-accordion", ["faq-accordion", "FaqEntry"]],
	["feature-row", ["feature-row", "FeatureEntry"]],
	["home-passport-banner", ["home-banner", "BannerEntry"]],
	["home-hero", ["home-hero", "HeroEntry"]],
	["passport-step-list", ["step-list", "StepsEntry"]],
	["passport-testimonials", ["testimonials", "TestimonialsEntry"]],
	["about-video", ["about-video", "VideoEntry"]],
]);

const removed = new Set([
	"planned-outage-banner",
	"home-name-change-banner",
	"answer-cards",
	"chat-input",
	"interaction-card",
	"voice-mode",
	"map",
]);

const name = "Caelin Design System";

const samples = new Map([
	["Government that works for you", "A workspace for your team"],
	["Renew your passport by mail", "Create a shared workspace"],
	[
		"Most people can renew by mail if their passport is undamaged.",
		"Invite teammates by email and choose what they can edit.",
	],
	["Your current passport must be undamaged.", "Only editors can publish changes."],
	[
		"Processing takes 4 to 6 weeks after we receive your application.",
		"Your changes are saved automatically as you work.",
	],
	["Expedited service costs an extra $60.", "You can change access at any time."],
	["Start application", "Create workspace"],
	["Passports", "Projects"],
	["How to renew", "Getting started"],
	["Renew, replace, or apply for a U.S. passport.", "Create, share, and organize your projects."],
	["Clear answers. Official sources.", "Everything in one place."],
	[
		"An official website of the United States government",
		"You’re viewing a preview of this project.",
	],
	["Passport book", "Team plan"],
	["Passport card", "Personal plan"],
	[
		"Valid for international air, sea, and land travel.",
		"Shared projects and unlimited team members.",
	],
	[
		"Valid for land and sea borders with Canada, Mexico, and the Caribbean.",
		"Private projects for one person.",
	],
	["Veterans health care", "Product news"],
	["Food assistance", "Weekly summaries"],
	["Housing support", "Event invitations"],
	["1600 PENNSYLVANIA AVE NW, WASHINGTON DC 20500-0005", "Design Studio"],
	["1600 Pennsylvania Ave, Washington DC 20500", "design studio"],
	["Renew a passport", "Renew a subscription"],
	["Replace a lost passport", "Change my plan"],
	["Get my first passport", "Start a free trial"],
	["Select a state", "Select a flavor"],
	["Enter a 5-digit ZIP code", "Enter a 6-digit verification code"],
	["More coming in 2027.", "Explore the collection."],
	["See what’s ahead", "Browse icons"],
	['href="/coming-soon"', 'href="/dev/components?entry=icons" target="_top"'],
]);

function customize(text) {
	for (const [sample, replacement] of samples) {
		text = text.replaceAll(sample, replacement);
	}

	return text
		.replaceAll("America Design System – America.gov", name)
		.replaceAll("America Design System", name)
		.replaceAll('content="America.gov"', 'content="' + name + '"')
		.replaceAll(">America<", ">Caelin<")
		.replaceAll("sample:`America`", "sample:`Caelin`");
}

function rebrand(file) {
	let page = readFileSync(file, "utf8")
		.replaceAll(/<script type="module" src="\/_astro\/base-html\.[^"]+"><\/script>/g, "")
		.replace(
			/<script>\(function\(\)\{const appPattern[\s\S]*?<\/script>/,
			`<script>
      (() => {
        let theme;
        try { theme = localStorage.getItem("caelin:theme"); } catch {}
        if (theme !== "light" && theme !== "dark") {
          theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        document.documentElement.dataset.theme = theme;
        document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#151515" : "#fff";
      })();
    </script>`,
		)
		.replaceAll(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
		.replaceAll(/<meta (?:property="og:|name="twitter:)[^>]*>/g, "")
		.replaceAll(/<link rel="(?:icon|apple-touch-icon|canonical)"[^>]*>/g, "");

	page = page
		.replaceAll(/<link rel="preload" [^>]*as="font"[^>]*>/g, "")
		.replace("</head>", '<link rel="stylesheet" href="/controls.css"></head>');

	if (file.includes("/combobox-select/")) {
		page = page
			.replaceAll("Virginia", "Vanilla")
			.replaceAll(/\bState\b/g, "Flavor")
			.replaceAll("address-level1", "off");
	}

	writeFileSync(file, customize(page));
}

for (const path of ["index.html", "dev/components"]) {
	cpSync("gallery/" + path, "dist/" + path, {
		recursive: true,
		filter: (file) =>
			!/\.(woff2?|ttf|otf|map)$/.test(file) &&
			!removed.has(file.split("/").pop()) &&
			!marketing.has(file.split("/").pop()) &&
			!/(?:america-wordmark|passport).*\.(webp|png|jpg|avif)$/.test(file),
	});
}

const index = "dist/dev/components/index.html";

rebrand(index);

cpSync("src/gallery-toolbar.css", "dist/gallery-toolbar.css");

const shell = readFileSync(index, "utf8")
	.replaceAll("<h3 data-orientation=", "<h2 data-orientation=")
	.replaceAll("</button></h3>", "</button></h2>")
	.replace("</head>", '<link rel="stylesheet" href="/gallery-toolbar.css"></head>')
	.replaceAll("@america/site-experience/styles/site.css", name + " / Foundations")
	.replace(/(component-export="ComponentGallery"[^>]* props=")([^"]+)"/, (_, prefix, encoded) => {
		const props = JSON.parse(encoded.replaceAll("&quot;", '"'));
		props.entries[1] = props.entries[1].filter(([, entry]) => !removed.has(entry.id[1]));

		for (const [, entry] of props.entries[1]) {
			const replacement = marketing.get(entry.id[1]);

			if (replacement) {
				entry.id[1] = replacement[0];
			}
			entry.source[1] = entry.id[1] === "icons" ? "Streamline Flex" : name + " / " + entry.group[1];
		}

		props.icons[1] = catalog.map(({ name: icon }) => [0, { name: [0, icon] }]);

		return prefix + JSON.stringify(props).replaceAll('"', "&quot;") + '"';
	})
	.replaceAll(/<li><a [^>]*href="\?entry=([\w-]+)">[^<]*<\/a><\/li>/g, (link, id) =>
		removed.has(id) ? "" : link.replace("?entry=" + id, "?entry=" + (marketing.get(id)?.[0] ?? id)),
	);

for (const id of removed) {
	if (shell.includes("?entry=" + id + '"')) {
		throw new Error("Unexpected gallery markup for " + id);
	}
}

// The public gallery opens directly. Keep standalone development previews out of search.
const landing = shell.replace(
	'<meta name="robots" content="noindex, follow">',
	'<meta name="description" content="Explore Caelin Sutch’s design system, color palette, typography, icons and interactive component examples.">',
);

writeFileSync(index, shell);

// Follow static imports and Astro island URLs instead of shipping the entire template.
const assets = new Set();
const available = new Set(readdirSync("gallery/_astro"));
function collectAssets(text) {
	for (const [, asset] of text.matchAll(
		/(?:^|["'`(])(?:\/_astro\/|\.\/)?([\w.-]+\.(?:m?js|css|svg|webp|wasm|mp4|mp3))(?=["'`)?])/g,
	)) {
		if (available.has(asset)) {
			assets.add(asset);
		}
	}
}
for (const file of readdirSync("dist/dev/components", { recursive: true })) {
	if (file.endsWith(".html")) {
		collectAssets(readFileSync("dist/dev/components/" + file, "utf8"));
	}
}
mkdirSync("dist/_astro", { recursive: true });
for (const asset of assets) {
	const source = "gallery/_astro/" + asset;
	if (asset.endsWith(".css")) {
		// The archived shell has its own serif declarations. Use the live UI theme.
		const css = readFileSync(source, "utf8")
			.replaceAll(/@font-face\{font-family:Rhymes[^}]*\}/g, "")
			.replaceAll(/var\(--font-rhymes(?:-display)?\), "Rhymes Fallback"/g, "var(--serif-face)")
			.replaceAll(/--font-rhymes(?:-display)?:"Rhymes (?:Display|Text)"/g, "");
		writeFileSync("dist/_astro/" + asset, css);
	} else {
		cpSync(source, "dist/_astro/" + asset);
	}
	if (/\.(m?js|css)$/.test(asset)) {
		collectAssets(readFileSync(source, "utf8"));
	}
}

for (const asset of readdirSync("dist/_astro")) {
	if (
		!/^(component-gallery|color-specimen|foundations|product-entries|use-theme|switch)\..*\.js$/.test(
			asset,
		)
	) {
		continue;
	}
	const file = "dist/_astro/" + asset;

	let script = customize(readFileSync(file, "utf8")).replaceAll("america:theme", "caelin:theme");

	// The exported gallery otherwise boots every iframe, including offscreen demos.
	// Keep the selected entry and explicit hover preloads.
	if (asset.startsWith("component-gallery.")) {
		const preload =
			",(0,L.useEffect)(()=>{if(!J.every(e=>Y.has(e)))return;let t=e.find(e=>!J.includes(e.id));t&&Z(t.id)},[e,J,Y,Z])";
		if (!script.includes(preload)) {
			throw new Error("Check the gallery preload effect after updating the export");
		}
		script = script.replace(preload, "");
	}

	// Match the sidebar accordion heading level when the exported shell hydrates.
	if (asset.startsWith("switch.")) {
		script = script.replace("F.Header,{children:", "F.Header,{render:(0,L.jsx)(`h2`,{}),children:");
	}
	if (asset.startsWith("color-specimen.")) {
		script = script.replace(
			"{title:`Text`,swatches:",
			"{title:`Brand`,swatches:[`bg-caelin-gold`,`bg-caelin-ink`,`bg-caelin-paper`]},{title:`Text`,swatches:",
		);
	}

	if (asset.startsWith("foundations.")) {
		script = script
			.replace(
				"{className:`type-heading-s`",
				"{className:`type-heading-m`,sample:`Along the river`},{className:`type-heading-s`",
			)
			.replace(
				"{className:`type-body-m`",
				"{className:`type-body-l`,sample:`Browse the collection by category.`},{className:`type-body-m`",
			);
	}

	if (asset.startsWith("product-entries.")) {
		const options = ["Apple", "Banana", "Cherry", "Mango", "Orange", "Pear", "Vanilla"].map(
			(label) => ({ label, value: label.slice(0, 2).toLowerCase() }),
		);

		script = script
			.replace(
				/\w+\.map\(e=>\(\{value:e\.value,label:e\.label,keywords:\[e\.value\]\}\)\)/,
				JSON.stringify(options),
			)
			.replaceAll("label:`State`", "label:`Flavor`")
			.replaceAll("autoComplete:`address-level1`", "autoComplete:`off`");
	}

	writeFileSync(file, script);
}

const entries = new Set(
	[...readFileSync("src/gallery.tsx", "utf8").matchAll(/export function (\w+Entry)\(/g)].map(
		(match) => match[1],
	),
);

entries.add("IconsEntry");

for (const folder of readdirSync("dist/dev/components", {
	withFileTypes: true,
})) {
	if (!folder.isDirectory()) {
		continue;
	}
	const file = "dist/dev/components/" + folder.name + "/index.html";
	rebrand(file);
	// The local sample sets differ from the snapshot. Mount those specimens
	// from their current data instead of hydrating obsolete rows.
	const html = readFileSync(file, "utf8").replace(
		/(<astro-island [^>]*component-export="(?:Colors|Typography)Entry"[^>]*?)client="load"([^>]*>)[\s\S]*?<\/astro-island>/,
		'<script>window.Astro.only = window.Astro.load;</script>$1client="only"$2</astro-island>',
	);

	const page = html.replaceAll(
		/<astro-island [^>]*component-export="(\w+Entry)"[^>]*>[\s\S]*?<\/astro-island>/g,
		(original, name) =>
			entries.has(name)
				? '<div style="display:contents" data-stylex-entry="' +
					name +
					'"></div><script type="module" src="/controls.js"></script>'
				: original,
	);

	const title = folder.name.replaceAll("-", " ");
	writeFileSync(
		file,
		page.includes("<h1")
			? page
			: page.replace(/<main[^>]*>/, '$&<h1 class="specimen-heading">' + title + "</h1>"),
	);
}

const template = readFileSync("dist/dev/components/button/index.html", "utf8");

for (const [slug, component] of marketing.values()) {
	const directory = "dist/dev/components/" + slug;
	mkdirSync(directory, { recursive: true });
	writeFileSync(
		directory + "/index.html",
		template
			.replace(
				'<h1 class="specimen-heading">button</h1>',
				'<h1 class="specimen-heading">' + slug.replaceAll("-", " ") + "</h1>",
			)
			.replace('data-stylex-entry="ButtonEntry"', 'data-stylex-entry="' + component + '"'),
	);
}

cpSync("gallery/doi-samples/doi_resources-doi-resources-10806-1.webp", "dist/river.webp");

cpSync("gallery/doi-samples/doi_resources-doi-resources-10842-1.webp", "dist/rapids.webp");

cpSync("media/field-notes.mp4", "dist/field-notes.mp4");

const missing = renderToStaticMarkup(createElement(NotFound, { label: "Back to the gallery" }));
writeFileSync(
	"dist/404.html",
	`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 — Page not found — Caelin Design System</title><link rel="stylesheet" href="/controls.css"></head><body>${missing}</body></html>`,
);

// Make the same fonts available to clean production builds without committing binaries.
cpSync("fonts", "dist/fonts", { recursive: true });
for (const row of readFileSync("fonts.sha256", "utf8").trim().split("\n")) {
	const [, source] = row.split(/\s+/);
	cpSync(source, "dist/fonts/" + source.split("/").pop());
}

// Library builds inline every font. Reuse the existing public files so each
// specimen downloads just the faces it actually uses.
const cssPath = "dist/controls.css";
let css = readFileSync(cssPath, "utf8");
for (const file of readdirSync("dist/fonts")) {
	if (!file.endsWith(".woff2")) {
		continue;
	}
	const bytes = readFileSync("dist/fonts/" + file).toString("base64");
	css = css.replaceAll("data:font/woff2;base64," + bytes, "/fonts/" + file);
}
writeFileSync(cssPath, css);

// Inline the initial shell rules. The full export remains available for hydrated
// controls and individual specimens without blocking the first paint.
const initial = landing.replaceAll(
	/<link rel="stylesheet" href="\/([^"]+\.css)">/g,
	(link, path) => {
		const source = readFileSync("dist/" + path, "utf8");
		if (!path.startsWith("_astro/")) {
			return "<style>" + source + "</style>";
		}
		let critical = "";
		if (path.startsWith("_astro/base-html.")) {
			const root = postcss.parse(source);
			root.walkAtRules("layer", (layer) => {
				if (layer.params !== "utilities") {
					return;
				}
				layer.walkRules((rule) => {
					const name = /^\.((?:\\.|[\w-])+)/.exec(rule.selector)?.[1];
					if (name && !landing.includes(name.replaceAll("\\", ""))) {
						rule.remove();
					}
				});
			});
			critical = "<style>" + root.toString() + "</style>";
		}
		return (
			critical +
			link.replace("rel=", `media="print" onload="this.media='all'" rel=`) +
			"<noscript>" +
			link +
			"</noscript>"
		);
	},
);
// Discover the gallery and its renderer before the Astro island reaches hydration.
const modules = [...initial.matchAll(/(?:component|renderer)-url="([^"]+)"/g)]
	.map(([, path]) => '<link rel="modulepreload" href="' + path + '">')
	.join("");
writeFileSync("dist/index.html", initial.replace("</title>", "</title>" + modules));
