import { expect, test } from "@playwright/test";

test("pagination groups overflow in the width popover and respects reduced motion", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/pagination");
	await expect(page.locator("#preview astro-island[ssr]")).toHaveCount(0);
	const panel = page.locator("[data-gallery-card]");
	await panel.getByRole("button", { name: "Resize", exact: true }).click();
	await expect(panel.locator(".preview-disclosure")).toHaveCSS("transition-duration", "0s");
	await panel.getByRole("slider").fill("123");
	const badge = panel.getByRole("button", { name: "123 pixels, show layout issues" });
	const popup = page.getByRole("dialog", { name: "Overflow at 123 px" });
	await expect(popup).toBeHidden();
	await badge.press("Enter");
	await expect(popup).toBeVisible();
	await expect(popup.getByText("Page 6", { exact: true })).toHaveCount(1);
	await expect(popup.getByText("Next page", { exact: true })).toHaveCount(1);
	await expect(popup).not.toContainText("svg");
	await page.keyboard.press("Escape");
	await expect(popup).toBeHidden();
	await panel.getByRole("button", { name: "Done", exact: true }).click();
	await expect(panel.getByRole("slider")).toHaveCount(0);
});

test("the selection slides between equal segments and honors reduced motion", async ({ page }) => {
	await page.goto("/segmented-control");
	await expect(page.locator("#preview astro-island[ssr]")).toHaveCount(0);
	const group = page.locator(".example-content [data-slot=segmented-control]");
	const choices = group.getByRole("radio");
	const indicator = group.locator("[data-slot=segment-indicator]");
	const first = await choices.first().boundingBox();
	const second = await choices.last().boundingBox();
	expect(first?.width).toBeGreaterThanOrEqual(112);
	expect(first?.width).toBe(second?.width);
	await expect(indicator).toBeVisible();
	const motion = await group.evaluate(async (el) => {
		const thumb = el.querySelector("[data-slot=segment-indicator]");
		el.querySelectorAll<HTMLElement>("[role=radio]")[1].click();
		await new Promise<void>((resolve) => {
			requestAnimationFrame(() => resolve());
		});
		const slide = thumb?.getAnimations()[0];
		if (!slide) {
			return null;
		}
		slide.pause();
		slide.currentTime = Number(slide.effect?.getTiming().duration) / 2;
		const x = thumb?.getBoundingClientRect().left;
		slide.finish();
		return x;
	});
	expect(motion).toBeGreaterThan(first?.x ?? 0);
	expect(motion).toBeLessThan(second?.x ?? 0);
	expect(await indicator.boundingBox()).toEqual(second);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await choices.first().click();
	expect(await indicator.boundingBox()).toEqual(first);
	expect(await indicator.evaluate((el) => el.getAnimations().length)).toBe(0);
});
