export type LayoutRules = {
	detectWrap?: boolean;
	lines?: Record<string, number>;
	ignore?: string;
	contain?: string;
	tolerance?: number;
	names?: Record<string, string>;
	placement?: Array<{ selector: string; centerY?: boolean; inset?: string }>;
};
export type LayoutIssue = {
	kind: "missing" | "wrap" | "overflow" | "collision" | "alignment" | "spacing";
	message: string;
	amount: number;
	box: { left: number; top: number; width: number; height: number };
};
// Playwright serializes this function into the browser. Keep its dependencies local
// and its results plain so the gallery and locator.evaluate use the same measurements.
export function inspectLayout(
	scope: Element,
	{
		detectWrap,
		lines = {},
		ignore,
		contain,
		tolerance = 1,
		names = {},
		placement = [],
	}: LayoutRules = {},
): Array<LayoutIssue> {
	const issues: Array<LayoutIssue> = [];
	function report(
		kind: LayoutIssue["kind"],
		message: string,
		{ left, top, width, height }: DOMRect,
		amount: number,
	) {
		issues.push({ kind, message, amount, box: { left, top, width, height } });
	}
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
		el.getAttribute("aria-label") ||
		el.getAttribute("data-slot") ||
		(el.matches("svg")
			? el.closest("[data-slot=pagination]")
				? "More pages"
				: "Icon"
			: el.tagName.toLowerCase());
	for (const [selector, max] of Object.entries(lines)) {
		const targets = scope.querySelectorAll(selector);
		if (!targets.length) {
			report("missing", "Missing layout target: " + selector, scope.getBoundingClientRect(), 0);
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
		// Cap font metrics at the line box, retaining at least one em for compressed lines.
		const style = getComputedStyle(el);
		const em = Number.parseFloat(style.fontSize);
		const line = Math.max(em, Number.parseFloat(style.lineHeight) || em);
		const rects = Array.from(range.getClientRects(), (raw) => {
			const height = Math.min(raw.height, line);
			return new DOMRect(raw.left, raw.top + (raw.height - height) / 2, raw.width, height);
		});
		const first = rects[0];
		if (detectWrap && first && rects.some((rect) => rect.top >= first.bottom - 1)) {
			report("wrap", describe(el) + " wraps", first, rects.length - 1);
		}
		for (const rect of rects) {
			if (rect.width < 1 || rect.height < 1) {
				continue;
			}
			fragments.push({
				owner: node,
				rect,
				name: names[el.tagName] ?? describe(el) + ' "' + text.slice(0, 40) + '"',
			});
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
			report(
				"wrap",
				label + " wrapped to " + count + " lines (max " + max + ")",
				el.getBoundingClientRect(),
				count - max,
			);
		}
		// A pseudo-element may expand a hit area. Measure visible content separately.
		if (count && el.clientWidth && el.scrollWidth > el.clientWidth + 1) {
			report(
				"overflow",
				label + " overflows horizontally",
				el.getBoundingClientRect(),
				el.scrollWidth - el.clientWidth,
			);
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

	const bounds = scope.getBoundingClientRect();
	if (contain) {
		const outside = fragments.filter(
			({ rect }) =>
				rect.left < bounds.left - tolerance ||
				rect.right > bounds.right + tolerance ||
				rect.top < bounds.top - tolerance ||
				rect.bottom > bounds.bottom + tolerance,
		);
		for (const { rect, name, owner } of outside) {
			// Report a control once when its text or icon overflows with it.
			if (outside.some((other) => other.owner !== owner && other.owner.contains(owner))) {
				continue;
			}
			const excess = Math.max(
				bounds.left - rect.left,
				rect.right - bounds.right,
				bounds.top - rect.top,
				rect.bottom - bounds.bottom,
			);
			if (excess > tolerance) {
				report("overflow", name + " outside " + contain, rect, excess);
			}
		}
	}
	for (const { selector, centerY, inset } of placement) {
		const child = scope.querySelector(selector);
		if (!child) {
			report("missing", "Missing layout target: " + selector, bounds, 0);
			continue;
		}
		const rect = child.getBoundingClientRect();
		if (centerY) {
			const delta = Math.abs((rect.top + rect.bottom - bounds.top - bounds.bottom) / 2);
			if (delta > 1) {
				report("alignment", describe(child) + " off center", rect, delta);
			}
		}
		if (inset) {
			const target = Number.parseFloat(getComputedStyle(scope).getPropertyValue(inset));
			const delta = Math.abs(rect.left - bounds.left - scope.clientLeft - target);
			if (!Number.isFinite(target)) {
				report("missing", "Missing inset token: " + inset, bounds, 0);
			} else if (delta > 1) {
				report("spacing", describe(child) + " incorrect inset", rect, delta);
			}
		}
	}
	// Sweep from top to bottom to avoid comparing every pair in large galleries.
	fragments.sort((a, b) => a.rect.top - b.rect.top);
	for (const [i, a] of fragments.entries()) {
		for (let j = i + 1; j < fragments.length; j++) {
			const b = fragments[j];
			if (b.rect.top >= a.rect.bottom - tolerance) {
				break;
			}
			if (a.owner.contains(b.owner) || b.owner.contains(a.owner)) {
				continue;
			}
			const overlap = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);

			const height = Math.min(a.rect.bottom, b.rect.bottom) - b.rect.top;
			if (overlap > tolerance && height > tolerance) {
				const rect = new DOMRect(Math.max(a.rect.left, b.rect.left), b.rect.top, overlap, height);
				report("collision", a.name + " collides with " + b.name, rect, Math.min(overlap, height));
			}
		}
	}
	return issues;
}
