import { defineConfig } from "oxlint";
import cloudflare from "@cloudflare/oxlint-config";

export default defineConfig({
	extends: [cloudflare],
	env: cloudflare.env,
	ignorePatterns: [
		...cloudflare.ignorePatterns,
		"**/dist/**",
		"**/.astro/**",
		"**/.cloudflare/**",
		"**/.wrangler/**",
		"**/gallery/**",
		"**/archive/**",
	],
	overrides: [
		{ files: ["**/*.astro"], globals: { Astro: "readonly" } },
		// DOM narrowing and CSSOM traversal require a browser constructor check.
		{ files: ["**/*.astro", "**/forced-focus.tsx"], rules: { "@nkzw/no-instanceof": "off" } },
		{ files: ["**/forced-focus.tsx"], rules: { "no-console": ["error", { allow: ["warn"] }] } },
		// StyleX's compiler and the gallery registry use module namespaces.
		{
			files: ["**/{feedback,marcom,index,icons,gallery}.tsx"],
			rules: { "import/no-namespace": "off" },
		},
	],
	jsPlugins: [{ name: "design", specifier: "./tools/oxlint/design.ts" }],
	plugins: [...new Set([...(cloudflare.plugins ?? []), "jsx-a11y" as const])],
	rules: {
		"jsx-a11y/alt-text": "error",
		"jsx-a11y/aria-props": "error",
		"jsx-a11y/aria-proptypes": "error",
		"jsx-a11y/aria-role": "error",
		"oxc/no-accumulating-spread": "error",
		"design/shared-controls": "error",
		"design/shared-icons": "error",
		"design/theme-values": "error",
	},
});
