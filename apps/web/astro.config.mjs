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
		"astro:build:ssr"({ manifest }) {
			const home = manifest.routes.find(({ routeData }) => routeData.route === "/");
			if (!home) {
				return;
			}
			const dependencies = new Set();
			function collect(entry) {
				for (const path of imports.get(entry) ?? []) {
					if (!dependencies.has(path)) {
						dependencies.add(path);
						collect(path);
					}
				}
			}
			for (const entry of imports.keys()) {
				if (/\/(index|Footer|PostHog)\.astro_astro_type_script_/.test(entry)) {
					collect(entry);
				}
			}
			home.links = [...dependencies].map((path) => "/" + path);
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
