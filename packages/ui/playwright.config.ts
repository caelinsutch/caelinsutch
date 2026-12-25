import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4679";
export default defineConfig({
	testDir: "./e2e",
	workers: 3,
	fullyParallel: true,
	forbidOnly: true,
	reporter: "list",
	use: { baseURL, screenshot: "only-on-failure", trace: "retain-on-failure" },
	projects: [320, 390, 768, 980, 1280].map((width) => ({
		name: String(width),
		use: { viewport: { width, height: 820 } },
	})),
	webServer: {
		command:
			"node_modules/.bin/astro preview --ignore-lock --no-background --host 127.0.0.1 --port 4679",
		url: baseURL,
	},
});
