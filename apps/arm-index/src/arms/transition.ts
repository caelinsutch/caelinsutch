import type { RefObject } from "react";

export type Origin = RefObject<DOMRect | null>;

// Animate the square image inside its object-fit box, independent of the column width.
export function movePhoto(element: HTMLElement, origin: Origin) {
	const start = origin.current;
	if (!start) {
		return;
	}
	origin.current = null;
	const end = element.getBoundingClientRect();
	const dx = start.left + start.width / 2 - end.left - end.width / 2;
	const dy = start.top + start.height / 2 - end.top - end.height / 2;
	const scale = Math.min(start.width, start.height) / Math.min(end.width, end.height);
	return element.animate(
		[
			{ transform: "translate(" + dx + "px," + dy + "px) scale(" + scale + ")" },
			{ transform: "none" },
		],
		{ duration: 460, easing: "cubic-bezier(.22,.78,.18,1)" },
	);
}

// Set the final scroll position before paint, then move the visible columns as
// one group. This avoids racing the browser's smooth scroll against the reveal.
export function animateAddition(rail: HTMLElement, before: Array<DOMRect>) {
	const columns = Array.from(rail.querySelectorAll<HTMLElement>(".column"));
	const added = columns.at(-1);
	if (!added || columns.length !== before.length + 1) {
		return;
	}
	rail.dataset.shifting = "";
	rail.scrollLeft = rail.scrollWidth;
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		delete rail.dataset.shifting;
		return;
	}
	const after = columns.map((column) => column.getBoundingClientRect());
	const bounds = rail.getBoundingClientRect();
	const timing = {
		duration: 460,
		easing: "cubic-bezier(.22,.78,.18,1)",
		fill: "backwards",
	} as const;
	const animations: Array<Animation> = [];
	// Limit long comparisons to one screen of travel.
	const travel = Math.min(
		bounds.width,
		after[0].width + Number.parseFloat(getComputedStyle(rail).columnGap),
	);
	// Track the image centers. Move left and right aligned text independently
	// so a change in column width never stretches the type or the product image.
	const slide = (element: Element, x: number, y = 0) => {
		if (Math.abs(x) + Math.abs(y) < 1) {
			return;
		}
		animations.push(
			element.animate(
				[{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "none" }],
				timing,
			),
		);
	};
	let incoming = 0;
	before.forEach((from, index) => {
		const to = after[index];
		const half = (from.width - to.width) / 2;
		const x = Math.min(travel, from.left - to.left + half);
		incoming = x;
		if (to.right + x < bounds.left || to.left > bounds.right) {
			return;
		}
		const column = columns[index];
		slide(column, x, from.top - to.top);
		if (Math.abs(half) > 0.5) {
			for (const label of column.querySelectorAll(".identity, dt")) {
				slide(label, -half);
			}
			for (const value of column.querySelectorAll(".detailHead button, dd")) {
				slide(value, half);
			}
		}
	});
	slide(added, incoming);
	// Let the image lead, then bring in the name and aligned measurements.
	Array.from(added.children).forEach((part, index) => {
		animations.push(
			part.animate(
				[
					{
						opacity: 0,
						transform: index === 0 ? "translateX(12%) scale(.92)" : "translateX(22px)",
					},
					{ opacity: 1, transform: "none" },
				],
				{ ...timing, delay: 65 + index * 32, duration: 390 },
			),
		);
	});
	function stop() {
		for (const animation of animations) {
			animation.cancel();
		}
		delete rail.dataset.shifting;
		rail.removeEventListener("wheel", stop);
		rail.removeEventListener("pointerdown", stop);
		rail.removeEventListener("keydown", stop);
	}
	rail.addEventListener("wheel", stop, { passive: true });
	rail.addEventListener("pointerdown", stop);
	rail.addEventListener("keydown", stop);
	animations.at(-1)?.addEventListener("finish", stop, { once: true });
	return stop;
}
