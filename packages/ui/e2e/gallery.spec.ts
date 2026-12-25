import { test, expect } from "@playwright/test";
import { planRules, phoneRules } from "../src/layout";
import { entries, url } from "../src/entries";
import { iconSizes } from "../src/icon-sizes";
import { lineLimits } from "./rules";
import {
	assertLayout,
	aligned,
	box,
	centered,
	gap,
	iconSize,
	near,
	nestedCorners,
} from "@caelinsutch/browser-tests";
import type { Locator } from "@playwright/test";

type Example = { root: Locator; preview: Locator };
const pagination = '[data-slot="pagination"]';
const checkbox = '[data-slot="checkbox"]';
const message = '[data-slot="field-message"]';

// Opt in by gallery slug. Keep all assertions outside the component bundle.
const checks: Record<string, (example: Example) => Promise<void>> = {
	async "step-list"({ root }) {
		const list = root.locator("ol");
		const steps = list.locator("li");
		await expect(steps).toHaveCount(3);
		const frame = await box(list);
		near("list aligns with first item", (await box(steps.first())).left, frame.left);
		await aligned(steps, frame.width < 640 ? "left" : "top");
	},
	async card({ root }) {
		for (const card of await root.locator("[data-slot=card]").all()) {
			const media = await box(card.locator("img"));
			const outer = await box(card);
			near("card media insets", media.top - outer.top, media.left - outer.left);
			near("card radius", outer.radius, media.radius + media.left - outer.left);
		}
	},
	async "about-video"({ root }) {
		const video = root.locator("video");
		await centered(root, video, "x");
		const frame = await box(video);
		near("video aspect ratio", frame.height, (frame.width * 9) / 16);
	},
	async "option-card"({ root }) {
		for (const card of await root.locator('[data-slot="option-card"]:has([role=radio])').all()) {
			await assertLayout(card, planRules);
		}
	},
	async "phone-field"({ preview, root }) {
		for (const field of await root.locator("[data-leading]").all()) {
			await assertLayout(field, phoneRules);
		}
		const code = preview.getByRole("combobox", { name: "Country code" });
		await expect(preview.locator("[data-leading]").getByRole("combobox")).toHaveCount(1);
		await iconSize(code.locator("svg"), iconSizes.compact);
	},
	async pagination({ preview }) {
		const nav = preview.locator(pagination);
		await iconSize(nav.locator("svg"), iconSizes.compact);
		await aligned(nav.locator("svg, button"), "y");
		for (const label of ["Previous page", "Next page"]) {
			const button = nav.getByRole("button", { name: label });
			await centered(button, button.locator("svg"));
		}
	},
	async checkbox({ root }) {
		const boxes = root.locator("[data-gallery-divider] " + checkbox);
		await aligned(boxes, "left");
		for (const item of await boxes.all()) {
			await centered(item.locator(".."), item, "y");
		}
		const checked = boxes.locator("svg").first();
		await iconSize(checked, iconSizes.mark);
		await centered(checked.locator('xpath=ancestor::*[@data-slot="checkbox"]'), checked);
	},
	async badge({ root }) {
		const plus = root.locator('[data-slot="badge"] svg[data-icon="only"]').first();
		const badge = plus.locator("..");
		await centered(badge, plus);
		expect((await box(badge)).width - (await box(plus)).width).toBeGreaterThanOrEqual(12);
	},
	async "field-message"({ root }) {
		root = root.locator("[data-gallery-divider]");
		await aligned(root.locator(message), "left");
		await aligned(root.locator(message + " svg"), "left");
	},
	async "home-hero"({ preview: root }) {
		const heading = root.locator("h1");
		const body = root.locator("p");
		await gap(heading, body, 12);
		await gap(body, root.locator("a"), 24);
		await aligned(root.locator("h1, p, a, img"), "x");
		near("hero image gutter", (await box(root.locator("img"))).left, (await box(root)).left);
	},
	async "home-banner"({ preview: root }) {
		const section = root.locator("section");
		const body = root.locator("p");
		const image = section.locator("img");
		await aligned(section.locator("h2, p, a"), "left");
		await gap(section.locator("h2"), body, 12);
		await gap(body, section.locator("a"), 24);
		await nestedCorners(section, image);
		const frame = await box(section);
		const photo = await box(image);
		const action = await box(section.locator("a"));
		near("banner gutter", frame.left, (await box(root)).left);
		if (frame.width < 640) {
			near("stacked image gap", photo.top - action.bottom, photo.left - frame.left);
		} else {
			await centered(section, image, "y");
			expect(photo.left).toBeGreaterThan(action.right);
		}
	},
};

for (const { slug, group } of entries) {
	test(slug, async ({ page }) => {
		await page.goto(url(slug));
		const root = page.locator("#preview");
		await expect(root).toBeVisible();
		await expect(root.locator("astro-island[ssr]")).toHaveCount(0);
		await page.evaluate(() => document.fonts.ready);
		const preview = root.locator(".example-content");
		const overflow = await root.evaluate((el) =>
			Math.max(document.documentElement.scrollWidth - innerWidth, el.scrollWidth - el.clientWidth),
		);
		expect(overflow, "page or preview horizontal overflow").toBeLessThanOrEqual(1);
		const card = root.locator("[data-gallery-card]");
		if (group !== "Foundations") {
			await expect(card).toHaveCount(1);
			await expect(card.getByRole("button", { name: "Resize", exact: true })).toBeVisible();
			await centered(card, preview);
		}
		expect(lineLimits[slug], "Missing layout rules for " + slug).toBeDefined();
		await assertLayout(page.locator("main"), { lines: { ".heading h1": 1, ...lineLimits[slug] } });
		await assertLayout(page.locator("header"), { lines: { a: 2 } });
		for (const action of await root.locator("[data-icon-only]").all()) {
			const svg = action.locator("svg");
			if (await svg.count()) {
				await centered(action, svg);
			}
		}
		await checks[slug]?.({ root, preview });
		if (group !== "Foundations") {
			const original = await box(preview);
			await card.getByRole("button", { name: "Resize", exact: true }).click();
			const slider = card.getByRole("slider", { name: "Preview width" });
			await expect(slider).toBeVisible();
			near("keeps initial width", (await box(preview)).width, original.width);
			await slider.press("Home");
			near("drag minimum", (await box(preview)).width, 96);
			await slider.press("ArrowRight");
			near("pixel step", (await box(preview)).width, 97);
			await card.getByRole("button", { name: "Done", exact: true }).click();
			await expect(slider).toHaveCount(0);
			await expect
				.poll(async () => Math.abs((await box(preview)).width - original.width))
				.toBeLessThanOrEqual(1);
		}
	});
}
