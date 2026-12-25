import type { PlaywrightTestConfig } from "@playwright/test";
export const browserDefaults = {
	workers: 3,
	fullyParallel: true,
	forbidOnly: true,
	reporter: "list",
	use: { screenshot: "only-on-failure", trace: "retain-on-failure" },
	projects: [320, 390, 768, 980, 1280].map((width) => ({
		name: String(width),
		use: { viewport: { width, height: 820 } },
	})),
} satisfies PlaywrightTestConfig;
