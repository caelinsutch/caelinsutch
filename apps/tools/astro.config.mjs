import stylex from "@stylexjs/unplugin";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
	site: "https://tools.caelinsutch.com",
	vite: { plugins: [stylex.vite({ cssInjectionTarget: (name) => name.includes("theme.") })] },
	integrations: [react()],
});
