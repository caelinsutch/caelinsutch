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

// Use text fragments, not entire paragraphs. A multiline paragraph can occupy
// several lines without colliding with itself. Intentional layers can be scoped out.
export type LayoutRules = {
	lines?: Record<string, number>;
	ignore?: string;
};
export function layoutIssues(root: Locator, rules: LayoutRules = {}) {
	return root.evaluate((scope, { lines = {}, ignore }) => {
		const issues = new Set<string>();
		type Fragment = { owner: Node; rect: DOMRect; name: string };
		const fragments: Array<Fragment> = [];
		const labels = new Map<Element, Array<number>>();
		const limits = new Map<Element, number>();
		const visible = (el: Element) =>
			!el.closest(".sr-only, [hidden], script, style, template" + (ignore ? ", " + ignore : "")) &&
			el.checkVisibility({
				opacityProperty: true,
				visibilityProperty: true,
				contentVisibilityAuto: true,
			});
		// Runs inside the browser.
		// oxlint-disable-next-line unicorn/consistent-function-scoping
		const describe = (el: Element) =>
			el.getAttribute("data-slot") || el.getAttribute("aria-label") || el.tagName.toLowerCase();
		for (const [selector, max] of Object.entries(lines)) {
			const targets = scope.querySelectorAll(selector);
			if (!targets.length) {
				issues.add("Missing layout target: " + selector);
			}
			for (const el of targets) {
				limits.set(el, max);
			}
		}
		const range = document.createRange();
		const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			const el = node.parentElement;
			const text = node.textContent?.trim();
			if (!el || !text || !visible(el)) {
				continue;
			}
			range.selectNodeContents(node);
			// Font metrics can extend outside the CSS line box. Keep at least
			// one em so a genuinely compressed line height still fails.
			const style = getComputedStyle(el);
			const em = Number.parseFloat(style.fontSize);
			const line = Math.max(em, Number.parseFloat(style.lineHeight) || em);
			for (const raw of range.getClientRects()) {
				const height = Math.min(raw.height, line);
				const rect = new DOMRect(raw.left, raw.top + (raw.height - height) / 2, raw.width, height);
				if (rect.width < 1 || rect.height < 1) {
					continue;
				}
				fragments.push({ owner: node, rect, name: describe(el) + ' "' + text.slice(0, 40) + '"' });
				for (
					let parent: Element | null = el;
					parent && parent !== scope;
					parent = parent.parentElement
				) {
					if (!limits.has(parent)) {
						continue;
					}
					const rows = labels.get(parent) ?? [];
					const y = rect.top + rect.height / 2;
					if (!rows.some((row) => Math.abs(row - y) < rect.height / 2)) {
						rows.push(y);
					}
					labels.set(parent, rows);
				}
			}
		}
		for (const [el, max] of limits) {
			if (!visible(el)) {
				continue;
			}
			const count = labels.get(el)?.length ?? 0;
			const label = describe(el) + " " + el.textContent?.trim().slice(0, 40);
			if (count > max) {
				issues.add(label + " wrapped to " + count + " lines (max " + max + ")");
			}
			// A pseudo-element may expand a hit area. Measure visible content separately.
			if (count && el.clientWidth && el.scrollWidth > el.clientWidth + 1) {
				issues.add(label + " overflows horizontally");
			}
		}
		for (const el of scope.querySelectorAll(
			"svg,img,video,button,a[href],[data-slot=switch],[data-slot=checkbox],[data-slot=badge],[data-field-surface],[role=radio]",
		)) {
			if (!visible(el)) {
				continue;
			}
			// A wrapped inline link has a separate hit area on each line.
			for (const rect of el.getClientRects()) {
				if (rect.width && rect.height) {
					fragments.push({ owner: el, rect, name: describe(el) });
				}
			}
		}
		// Sweep from top to bottom to avoid comparing every pair in large galleries.
		fragments.sort((a, b) => a.rect.top - b.rect.top);
		for (const [i, a] of fragments.entries()) {
			for (let j = i + 1; j < fragments.length; j++) {
				const b = fragments[j];
				if (b.rect.top >= a.rect.bottom - 1) {
					break;
				}
				if (a.owner.contains(b.owner) || b.owner.contains(a.owner)) {
					continue;
				}
				const overlap = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
				if (overlap > 1) {
					issues.add(
						a.name +
							" collides with " +
							b.name +
							" (" +
							Math.round(overlap) +
							"px horizontal overlap)",
					);
				}
			}
		}
		return Array.from(issues);
	}, rules);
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
