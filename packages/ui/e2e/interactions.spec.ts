import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { assertLayout, box, centered, near } from "./layout";

// Capture real transitions, even when they finish before the next assertion.
async function observeMotion(page: Page, selector: string) {
	return page.evaluateHandle((target) => {
		const events: Array<string> = [];
		document.addEventListener("transitionrun", (event) => {
			if (Array.from(document.querySelectorAll(target)).some((el) => el === event.target)) {
				events.push(event.propertyName);
			}
		});
		return events;
	}, selector);
}

test("search opens with motion, aligns text and restores focus", async ({ page, viewport }) => {
	await page.goto("/");
	const events = await observeMotion(page, ".ui-commands");
	const trigger = page.locator("#search");
	await trigger.click();
	const dialog = page.getByRole("dialog");
	const input = dialog.locator("input");
	await expect(input).toBeFocused();
	await expect.poll(() => events.jsonValue()).toContain("transform");
	await expect(dialog).toHaveCSS("transform", "none");
	await page.evaluate(() => document.fonts.ready);
	const frame = await box(dialog);
	await assertLayout(dialog, { lines: { "[role=option]": 1 } });
	const field = await box(input);
	const result = await box(dialog.getByRole("option").first());
	near("input and result text", field.textLeft, result.textLeft);
	near(
		"top and left text insets",
		field.y -
			(await input.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))) / 2 -
			frame.top,
		field.textLeft - frame.left,
	);
	if (viewport && viewport.width < 768) {
		near("bottom sheet", frame.bottom, viewport.height);
	} else if (viewport) {
		near("dialog center", frame.y, viewport.height / 2);
	}
	const close = dialog.getByRole("button", { name: "Close dialog" });
	await centered(close, close.locator("svg"));
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
	await expect(trigger).toBeFocused();
	await page.keyboard.press("Meta+k");
	await expect(input).toBeFocused();
	await input.fill("Pagination");
	await page.keyboard.press("Enter");
	await expect(page).toHaveURL(/\/pagination\/?$/);
});

test("accordion animates and aligns open content", async ({ page }) => {
	await page.goto("/accordion");
	const card = page.locator(".example-content [data-slot=accordion-card]").first();
	const trigger = card.getByRole("button");
	const events = await observeMotion(page, "[data-slot=accordion-panel]");
	await trigger.click();
	await expect(trigger).toHaveAttribute("aria-expanded", "true");
	await expect.poll(() => events.jsonValue()).toContain("height");
	const content = card.locator("[data-slot=accordion-panel] p");
	await expect(content).toBeVisible();
	await expect(card.locator("[data-slot=accordion-panel]")).toHaveCSS("opacity", "1");
	await assertLayout(card, { lines: { button: 3, p: 5 } });
	near("accordion left edge", (await box(trigger)).textLeft, (await box(content)).left);
	await trigger.click();
	await expect(content).toBeHidden();
});

test("reduced motion disables search and accordion transitions", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/accordion");
	await page.locator(".example-content [data-slot=accordion-card] button").first().click();
	await expect(page.locator(".example-content [data-slot=accordion-panel]").first()).toHaveCSS(
		"transition-duration",
		"0s",
	);
	await page.keyboard.press("Control+k");
	await expect(page.getByRole("dialog")).toHaveCSS("transition-duration", "0s");
});

test("sidebar preserves scroll and active row position", async ({ page, viewport }) => {
	const mobile = viewport && viewport.width < 768;
	async function openNav() {
		if (mobile) {
			await page.locator("#menu").click();
			await expect(page.getByRole("dialog")).toHaveCSS("transform", "none");
		}
	}
	await page.goto("/field-message");
	await openNav();
	const nav = page.locator("#sidebar nav");
	const next = nav.getByRole("link", { name: "Input", exact: true });
	await next.evaluate((el) => el.scrollIntoView({ block: "center" }));
	const top = await nav.evaluate((el) => el.scrollTop);
	expect(top).toBeGreaterThan(0);
	const position = await box(next);
	await next.click();
	await expect(page).toHaveURL(/\/input\/?$/);
	await openNav();
	await expect(next).toHaveAttribute("aria-current", "page");
	near("scroll offset", await nav.evaluate((el) => el.scrollTop), top);
	near("row top", (await box(next)).top, position.top);
});

for (const slug of [
	"input",
	"phone-field",
	"select",
	"combobox-select",
	"currency-input",
	"number-stepper",
]) {
	test(slug + " hover and focus without layout shift", async ({ page }) => {
		await page.goto("/" + slug);
		const selector =
			".example-content [data-field-surface=" +
			(slug === "select"
				? "select"
				: slug === "input" || slug === "phone-field"
					? "input"
					: "group") +
			"]";
		const field = page.locator(selector);
		await expect(field).toBeVisible();
		await expect(page.locator("#preview astro-island[ssr]")).toHaveCount(0);
		const events = await observeMotion(page, selector);
		const before = await box(field);
		const border = await field.evaluate((el) => getComputedStyle(el).borderTopColor);
		await field.hover();
		await expect.poll(() => events.jsonValue()).toContain("border-top-color");
		await expect(field).not.toHaveCSS("border-top-color", border);
		const control = slug === "select" ? field : field.locator("input");
		await control.focus();
		await expect(control).toBeFocused();
		await expect(field).not.toHaveCSS("box-shadow", "none");
		const after = await box(field);
		for (const key of ["x", "y", "width", "height"] as const) {
			near(slug + " focus " + key, after[key], before[key]);
		}
		if (slug === "select" || slug === "combobox-select") {
			await control.press("ArrowDown");
			const popup = page.locator("[data-field-popup]");
			await expect(popup).toBeVisible();
			await expect(popup).toHaveCSS("transform", "none");
			await assertLayout(popup, { lines: { "[role=option]": 1 } });
			await page.keyboard.press("Escape");
			await expect(popup).toBeHidden();
		}
	});
}

test("tall dialog keeps heading and close action visible while scrolling", async ({ page }) => {
	await page.goto("/modal");
	await page.getByRole("button", { name: "Open tall dialog" }).click();
	const dialog = page.getByRole("dialog");
	await expect(dialog).toHaveCSS("transform", "none");
	const close = dialog.getByRole("button", { name: "Close dialog" });
	const before = await box(close);
	const content = dialog.locator(".dialog-content");
	await content.evaluate((el) => {
		el.scrollTop = el.scrollHeight;
	});
	expect(await content.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
	near("fixed dialog close", (await box(close)).y, before.y);
	await expect(content.getByRole("button", { name: "Close" })).toBeInViewport();
	await assertLayout(dialog.locator(".dialog-bar"), { lines: { h2: 2 } });
	await close.click();
	await expect(dialog).toBeHidden();
});
