import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { resolve } from "node:path";
import { openStatic } from "../src/static";
import { aligned, assertLayout, centered, near, box } from "../src/index";

const assets = {
	web: "apps/web/.cloudflare/output/v1/workers/default/assets",
	tools: "apps/tools/dist",
	garden: "apps/garden-verse/public",
	seals: "apps/agency-seals/dist",
	dust: "apps/dust-off/public",
	paper: "paper-browser/dist",
};

function open(page: Page, app: keyof typeof assets, path = "/") {
	return openStatic(page, resolve(import.meta.dirname, "../../..", assets[app]), path);
}

test("portfolio introduction, writing and Short Stack download", async ({ page }) => {
	await open(page, "web");
	await assertLayout(page.locator(".intro"), { lines: { h1: 2 } });
	await assertLayout(page.locator("#writing"), { lines: { h2: 1, time: 1 } });
	const download = page.locator('a[download="Short-Stack.dmg"]');
	await download.scrollIntoViewIfNeeded();
	await expect(download.locator(".experiment-badge")).toBeVisible();
	await expect(download).toHaveAttribute("href", /\/short-stack\/download$/);
	await assertLayout(page.locator(".experiment-gallery"), {
		ignore: ".experiment-card :is(video,img)",
		lines: { "a[download]": 1 },
	});
});
test("portfolio about and contact links", async ({ page }) => {
	await open(page, "web", "/about/");
	await assertLayout(page.locator(".profile"), { lines: { h1: 1, "nav a": 1 } });
});
test("tools search, filtering and empty state", async ({ page }) => {
	await open(page, "tools");
	await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
	await assertLayout(page.locator("header"), { lines: { a: 1 } });
	const content = page.locator("#content");
	await assertLayout(content, {
		lines: { h1: 1, "article h2": 2, ".actions a": 1, "[role=radio]": 1 },
	});
	await page.keyboard.press("/");
	const search = page.getByRole("searchbox");
	await expect(search).toBeFocused();
	await search.fill("nonexistent-tool-xyz");
	await expect(page.getByRole("status")).toHaveText("No matching tools");
	await search.clear();
	await expect(content.locator("article").first()).toBeVisible();
	const filter = page.getByRole("radio", { name: "Web apps" });
	await filter.click();
	await expect(filter).toBeChecked();
	await expect(content.getByRole("link", { name: "Open app" }).first()).toBeVisible();
});
test("Garden Verse navigation and editor", async ({ page }) => {
	await open(page, "garden");
	// Botanical glyphs in the illustration deliberately overlap the poem.
	await assertLayout(page.locator("main"), {
		ignore: "figure",
		lines: { h1: 1, button: 1, "nav a": 1 },
	});
	const title = page.locator("article h2");
	const first = await title.innerText();
	await page.locator("#next").click();
	await expect(title).not.toHaveText(first);
	if (await page.locator("#edit").isVisible()) {
		await page.locator("#edit").click();
	}
	await expect(page.locator("#poem")).toBeVisible();
	await assertLayout(page.locator("footer"), { lines: { button: 1 } });
});
test("agency search controls and results", async ({ page }) => {
	// CI renders the WebGL atlas in software while the search dialog is active.
	test.slow();
	await open(page, "seals");
	const browse = page.locator("#browse");
	await expect(browse).toBeVisible();
	await assertLayout(browse, { lines: { button: 1, a: 1 } });
	await page.locator("#search").click();
	const dialog = page.getByRole("dialog");
	const input = dialog.locator("input");
	await expect(input).toBeFocused({ timeout: 15_000 });
	await input.fill("NASA");
	await expect(dialog.getByRole("option").first()).toBeVisible();
	await assertLayout(dialog, { lines: { "[role=option]": 3 } });
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
});
test("Dust Off toolbar and play controls", async ({ page }) => {
	await open(page, "dust");
	await assertLayout(page.locator("header"), { lines: { button: 1 } });
	await aligned(page.locator("header button"), "y");
	await assertLayout(page.locator("main"), { ignore: "h1", lines: { "#mic": 1, "#tip": 1 } });
	const sound = page.locator("#sound");
	await centered(sound, sound.locator("svg"));
	await sound.click();
	await expect(sound).toHaveAttribute("aria-label", /enable sound/i);
});
test("Paper Browser address bar and desk controls", async ({ page }) => {
	await open(page, "paper");
	const bar = page.locator("header");
	await assertLayout(bar);
	await assertLayout(page.locator("footer"));
	const address = bar.locator("input");
	await expect(address).toBeVisible();
	const frame = await box(bar);
	const field = await box(address);
	expect(field.left).toBeGreaterThanOrEqual(frame.left);
	expect(field.right).toBeLessThanOrEqual(frame.right);
	near("address and reload alignment", field.y, (await box(bar.locator("#reload"))).y);
	await address.click();
	await expect(address).toBeFocused();
});
