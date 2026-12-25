import { browserDefaults } from "@caelinsutch/browser-tests/config";
import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4679";
export default defineConfig({
	testDir: "./e2e",
	...browserDefaults,
	use: { ...browserDefaults.use, baseURL },
	webServer: {
		command:
			"node_modules/.bin/astro preview --ignore-lock --no-background --host 127.0.0.1 --port 4679",
		url: baseURL,
	},
});
