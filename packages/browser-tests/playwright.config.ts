import { defineConfig } from "@playwright/test";
import { browserDefaults } from "./src/config";
export default defineConfig({
	...browserDefaults,
	testDir: "./e2e",
	use: { ...browserDefaults.use, serviceWorkers: "block" },
});
