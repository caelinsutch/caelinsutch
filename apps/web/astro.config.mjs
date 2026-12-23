import { readFile, writeFile } from "node:fs/promises";
import stylex from "@stylexjs/unplugin";
// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";

// Discover static dependencies with the entry scripts. Leave lazy imports
// (including the footer WebGL scene) to their existing visibility triggers.
const imports = new Map();
const preloadModules = {
	name: "homepage-modulepreload",
	hooks: {
		async "astro:build:generated"({ dir }) {
			const file = new URL("index.html", dir);
			const html = await readFile(file, "utf8");
			const dependencies = new Set();
			function collect(entry) {
				for (const path of imports.get(entry) ?? []) {
					if (imports.has(path) && !dependencies.has(path)) {
						dependencies.add(path);
						collect(path);
					}
				}
			}
			for (const [, entry] of html.matchAll(/<script[^>]+src="\/([^"]+\.js)"/g)) {
				collect(entry);
			}
			const links = [...dependencies]
				.map((path) => `<link rel="modulepreload" href="/${path}">`)
				.join("");
			await writeFile(file, html.replace("</title>", "</title>" + links));
		},
	},
};

export default defineConfig({
	site: "https://caelinsutch.com",
	output: "server",
	build: { inlineStylesheets: "always" },
	vite: {
		plugins: [
			{
				name: "homepage-imports",
				generateBundle(_, bundle) {
					if (this.environment.name !== "client") {
						return;
					}
					for (const chunk of Object.values(bundle)) {
						if (chunk.type === "chunk") {
							imports.set(chunk.fileName, chunk.imports);
						}
					}
				},
			},
			stylex.vite({
				// Vite names the shared UI chunk src or theme by build pass. Page-specific
				// chunks (including 404) are not loaded by every route using controls.
				cssInjectionTarget: (name) => /(?:^|\/)(?:src|theme)\.[^.]+\.css$/.test(name),
			}),
		],
	},
	adapter: cloudflare(),
	integrations: [react(), mdx(), preloadModules],
});
