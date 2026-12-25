import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import stylex from "@stylexjs/unplugin";
import { cpSync, readFileSync } from "node:fs";

export default defineConfig({
	site: "https://ui.caelinsutch.com",
	output: "static",
	devToolbar: { enabled: false },
	server: { port: 4477 },
	integrations: [
		react(),
		{
			name: "gallery-fonts",
			hooks: {
				"astro:build:done"({ dir }) {
					// Existing consumers bootstrap the licensed faces at their stable public URLs.
					for (const row of readFileSync("fonts.sha256", "utf8").trim().split("\n")) {
						const [, source] = row.split(/\s+/);
						cpSync(source, new URL("fonts/" + source.split("/").pop(), dir));
					}
					cpSync("fonts", new URL("fonts/", dir), { recursive: true });
				},
			},
		},
	],
	vite: { plugins: [stylex.vite({ cssInjectionTarget: (name) => name.includes("theme.") })] },
});
