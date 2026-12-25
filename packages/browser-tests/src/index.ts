import { inspectLayout } from "./layout";
import type { LayoutRules } from "./layout";
import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

// Compare CSS pixels, allowing subpixel rounding across browsers and fonts.
export function near(label: string, actual: number, expected: number, tolerance = 1) {
	expect(
		Math.abs(actual - expected),
		label + " expected " + expected + ", received " + actual,
	).toBeLessThanOrEqual(tolerance);
}

export async function box(target: Locator) {
	await expect(target).toBeVisible();
	return target.evaluate((el) => {
		const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
		const style = getComputedStyle(el);
		return {
			left,
			top,
			right,
			bottom,
			width,
			height,
			x: left + width / 2,
			y: top + height / 2,
			textLeft:
				left + Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft),
			radius: Math.min(Number.parseFloat(style.borderTopLeftRadius), width / 2, height / 2),
		};
	});
}

export async function centered(parent: Locator, child: Locator, axes = "xy") {
	const outer = await box(parent);
	const inner = await box(child);
	if (axes.includes("x")) {
		near(String(child) + " horizontal center", inner.x, outer.x);
	}
	if (axes.includes("y")) {
		near(String(child) + " vertical center", inner.y, outer.y);
	}
}

export async function nestedCorners(parent: Locator, child: Locator) {
	const outer = await box(parent);
	const inner = await box(child);
	const inset = outer.right - inner.right;
	near("equal right and bottom insets", outer.bottom - inner.bottom, inset);
	near("outer radius = inner radius + inset", outer.radius, inner.radius + inset);
}

export async function gap(before: Locator, after: Locator, px: number) {
	const a = await box(before);
	const b = await box(after);
	near(String(after) + " vertical gap", b.top - a.bottom, px);
}

export async function aligned(items: Locator, edge: "left" | "top" | "x" | "y") {
	const list = await items.all();
	expect(list.length, String(items)).toBeGreaterThan(1);
	const first = await box(list[0]);
	for (const item of list.slice(1)) {
		near(String(item) + " " + edge, (await box(item))[edge], first[edge]);
	}
}

export async function iconSize(icons: Locator, px: number) {
	const sizes = await icons.evaluateAll((nodes) =>
		nodes.map((n) => [n.getBoundingClientRect().width, n.getBoundingClientRect().height]),
	);
	expect(sizes.length, String(icons)).toBeGreaterThan(0);
	for (const size of sizes) {
		expect(size, String(icons)).toEqual([px, px]);
	}
}

export type { LayoutRules } from "./layout";
export async function layoutIssues(root: Locator, rules: LayoutRules = {}) {
	const issues = await root.evaluate(inspectLayout, rules);
	return Array.from(new Set(issues.map((issue) => issue.message)));
}

export async function assertLayout(root: Locator, rules?: LayoutRules) {
	expect(await layoutIssues(root, rules), String(root)).toEqual([]);
}

// Capture real transitions, even when they finish before the next assertion.
export async function observeMotion(page: Page, selector: string) {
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
