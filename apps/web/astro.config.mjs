import stylex from "@stylexjs/unplugin";
// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";

// https://astro.build/config
export default defineConfig({
	site: "https://caelinsutch.com",
	output: "server",
	build: { inlineStylesheets: "always" },
	vite: {
		plugins: [
			stylex.vite({
				// Vite names the shared UI chunk src or theme by build pass. Page-specific
				// chunks (including 404) are not loaded by every route using controls.
				cssInjectionTarget: (name) => /(?:^|\/)(?:src|theme)\.[^.]+\.css$/.test(name),
			}),
		],
	},
	adapter: cloudflare(),
	integrations: [react(), mdx()],
});
