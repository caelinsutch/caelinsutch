import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { resolve, sep, extname } from "node:path";
import { existsSync } from "node:fs";
// Serve only local static builds. Never contact analytics, leaderboards or capture services.
export async function openStatic(page: Page, directory: string, path = "/", homeFile?: string) {
	const root = resolve(directory);
	const origin = "http://localhost";
	await page.route("**/*", async (route) => {
		const request = route.request();
		const url = new URL(request.url());
		if (url.origin !== origin || request.method() !== "GET" || request.resourceType() === "media") {
			return route.abort();
		}
		if (homeFile && url.pathname === "/") {
			return route.fulfill({ path: homeFile, contentType: "text/html" });
		}
		const file = resolve(
			root,
			"." + decodeURIComponent(url.pathname),
			extname(url.pathname) ? "" : "index.html",
		);
		if (!file.startsWith(root + sep) || !existsSync(file)) {
			return route.fulfill({ status: 404 });
		}
		return route.fulfill({ path: file });
	});
	const response = await page.goto(origin + path);
	expect(response?.status(), directory + path).toBe(200);
	await page.evaluate(() => document.fonts.ready);
	await expect(page.locator("body")).toBeVisible();
	const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(overflow, directory + " horizontal overflow").toBeLessThanOrEqual(1);
}
