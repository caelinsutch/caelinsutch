import stylex from "@stylexjs/unplugin";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
	server: { port: 4381 },
	devToolbar: { enabled: false },
	integrations: [react()],
	build: { inlineStylesheets: "always" },
	vite: { plugins: [stylex.vite()] },
});
