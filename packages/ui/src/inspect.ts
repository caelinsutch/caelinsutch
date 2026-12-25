import "./inspect.css";

function isElement(node: Node): node is Element {
	return node.nodeType === Node.ELEMENT_NODE;
}
function node(parent: HTMLElement, name: string, text = "") {
	const el = document.createElement("div");
	el.className = name;
	el.textContent = text;
	parent.append(el);
	return el;
}
function position(el: HTMLElement, x: number, y: number, width?: number, height?: number) {
	el.style.left = x + "px";
	el.style.top = y + "px";
	if (width !== undefined) {
		el.style.width = width + "px";
	}
	if (height !== undefined) {
		el.style.height = height + "px";
	}
}

export function inspect(preview: HTMLElement) {
	const layer = node(document.body, "ui-spec-layer");
	layer.setAttribute("aria-hidden", "true");
	// Share the status rail when several independent regions are inspected.
	let rail = document.querySelector<HTMLElement>(".ui-spec-rail");
	if (!rail) {
		rail = node(document.body, "ui-spec-rail");
	}
	const status = node(rail, "ui-spec-status");
	status.setAttribute("role", "status");
	const controller = new AbortController();
	const options = { signal: controller.signal };
	let selected: Element | null = null;
	let hovered: Element | null = null;
	let measure = false;
	let frame = 0;
	function target(event: MouseEvent) {
		const hit = document.elementFromPoint(event.clientX, event.clientY);
		if (!hit || hit === preview || !preview.contains(hit)) {
			return null;
		}
		const item =
			hit.closest("button,a,label,[role=option]") ??
			hit.closest("[data-slot],figure,[data-measure]") ??
			hit;
		if (!preview.contains(item) || item === preview) {
			return hit;
		}
		return event.shiftKey && item.parentElement && item.parentElement !== preview
			? item.parentElement
			: item;
	}
	function label(text: string, x: number, y: number, kind = "") {
		const tag = node(layer, "ui-spec-tag " + kind, text);
		position(
			tag,
			Math.max(4, Math.min(innerWidth - tag.offsetWidth - 4, x - tag.offsetWidth / 2)),
			Math.max(4, Math.min(innerHeight - tag.offsetHeight - 4, y)),
		);
	}
	function outline(rect: DOMRect, kind = "") {
		const box = node(layer, "ui-spec-box " + kind);
		position(box, rect.left, rect.top, rect.width, rect.height);
	}
	function distance(x: number, y: number, dx: number, dy: number) {
		const length = Math.round(dx + dy);
		if (!length) {
			return;
		}
		const line = node(layer, "ui-spec-line");
		position(line, x, y, dx || 1, dy || 1);
		label(String(length), x + dx / 2 + (dy ? 19 : 0), y + dy / 2 - (dx ? 24 : 10), "gap");
	}
	function gaps(a: DOMRect, b: DOMRect) {
		const x = Math.max(a.left, b.left),
			y = Math.max(a.top, b.top);
		const right = Math.min(a.right, b.right),
			bottom = Math.min(a.bottom, b.bottom);
		const midX = (x + right) / 2,
			midY = (y + bottom) / 2;
		if (right < x) {
			distance(right, midY, x - right, 0);
		}
		if (bottom < y) {
			distance(midX, bottom, 0, y - bottom);
		}
		if (right >= x && bottom >= y) {
			distance(Math.min(a.left, b.left), midY, Math.abs(a.left - b.left), 0);
			distance(midX, Math.min(a.top, b.top), 0, Math.abs(a.top - b.top));
			distance(right, midY, Math.abs(a.right - b.right), 0);
			distance(midX, bottom, 0, Math.abs(a.bottom - b.bottom));
		}
	}
	// Project visible children onto both axes. Merging overlapping intervals also
	// handles wrapped rows, grids and siblings of different heights.
	function rulers(el: Element, rect: DOMRect, style: CSSStyleDeclaration) {
		const boxes: Array<DOMRect> = [];
		for (const child of el.childNodes) {
			if (isElement(child)) {
				const css = getComputedStyle(child);
				if (
					css.position === "absolute" ||
					css.position === "fixed" ||
					css.visibility === "hidden"
				) {
					continue;
				}
				const box = child.getBoundingClientRect();
				if (box.width && box.height) {
					boxes.push(box);
				}
			} else if (child.nodeType === Node.TEXT_NODE && child.textContent?.trim()) {
				const range = document.createRange();
				range.selectNodeContents(child);
				boxes.push(range.getBoundingClientRect());
			}
		}
		for (const horizontal of [true, false]) {
			const start = horizontal ? rect.left : rect.top;
			const end = horizontal ? rect.right : rect.bottom;
			const near = horizontal ? rect.top : rect.left;
			const far = horizontal ? rect.bottom : rect.right;
			const length = end - start;
			const rail = near >= 34 ? near - 8 : near + 8;
			const line = node(
				layer,
				"ui-spec-line dimension " + (horizontal ? "horizontal" : "vertical"),
			);
			position(
				line,
				horizontal ? start : rail,
				horizontal ? rail : start,
				horizontal ? length : 1,
				horizontal ? 1 : length,
			);
			const middle = (start + end) / 2;
			label(
				String(Math.round(length)),
				horizontal ? middle : rail - 19,
				horizontal ? rail - 23 : middle - 9,
				"dimension",
			);
			const from = Number.parseFloat(horizontal ? style.paddingLeft : style.paddingTop);
			const to = Number.parseFloat(horizontal ? style.paddingRight : style.paddingBottom);
			const limit = horizontal ? innerHeight : innerWidth;
			const track = far + (far + 32 < limit ? 15 : -12);
			let previous = -Infinity;
			function segment(a: number, b: number, kind: string) {
				const size = b - a;
				if (size < 0.5) {
					return;
				}
				if (kind !== "dimension") {
					const band = node(layer, "ui-spec-band " + kind);
					position(
						band,
						horizontal ? a : near,
						horizontal ? near : a,
						horizontal ? size : far - near,
						horizontal ? far - near : size,
					);
				}
				const center = (a + b) / 2;
				if (center - previous < (horizontal ? 29 : 20)) {
					return;
				}
				previous = center;
				label(
					String(Math.round(size)),
					horizontal ? center : track,
					(horizontal ? track : center) - 9,
					kind,
				);
			}
			const low = start + from,
				high = end - to;
			segment(start, low, "padding");
			const ranges = boxes
				.map((box) => (horizontal ? [box.left, box.right] : [box.top, box.bottom]))
				.sort((a, b) => a[0] - b[0]);
			let cursor = low;
			const tracks: Array<[number, number]> = [];
			for (const [a, b] of ranges) {
				const last = tracks.at(-1);
				if (last && a <= last[1] + 1) {
					last[1] = Math.max(last[1], b);
				} else {
					tracks.push([a, b]);
				}
			}
			for (const [a, b] of tracks) {
				if (b <= low || a >= high) {
					continue;
				}
				if (a > cursor + 1) {
					segment(cursor, a, "spacing");
				}
				if (b - a >= 32 && (tracks.length > 1 || from + to > 0)) {
					segment(Math.max(low, a), Math.min(high, b), "dimension");
				}
				cursor = Math.max(cursor, b);
			}
			if (ranges.length && high > cursor + 1) {
				segment(cursor, high, "spacing");
			}
			segment(high, end, "padding");
		}
	}
	function draw() {
		frame = 0;
		layer.replaceChildren();
		if (selected && !preview.contains(selected)) {
			selected = null;
		}
		if (hovered && !preview.contains(hovered)) {
			hovered = null;
		}
		const el = selected ?? hovered;
		if (el !== observed) {
			if (observed && observed !== preview) {
				observer.unobserve(observed);
			}
			observed = el;
			if (el) {
				observer.observe(el);
			}
		}
		if (!el) {
			status.textContent = "";
			return;
		}
		const rect = el.getBoundingClientRect();
		const style = getComputedStyle(el);
		outline(rect, selected ? "selected" : "");
		if (rect.bottom < 0 || rect.right < 0 || rect.left > innerWidth || rect.top > innerHeight) {
			status.textContent = "";
			return;
		}
		const size = Math.round(rect.width) + " × " + Math.round(rect.height);
		const description =
			size +
			" · Padding " +
			style.padding +
			" · Radius " +
			(style.borderTopLeftRadius.endsWith("px")
				? Math.min(Number.parseFloat(style.borderTopLeftRadius), rect.width / 2, rect.height / 2) +
					"px"
				: style.borderTopLeftRadius) +
			" · Type " +
			style.fontSize +
			" / " +
			style.lineHeight;
		if (status.textContent !== description) {
			status.textContent = description;
		}
		if (selected && hovered && hovered !== selected) {
			const other = hovered.getBoundingClientRect();
			outline(other, "hovered");
			if (measure) {
				gaps(rect, other);
				return;
			}
		}
		rulers(el, rect, style);
	}
	function schedule() {
		if (!frame) {
			frame = requestAnimationFrame(draw);
		}
	}
	let observed: Element | null = null;
	const observer = new ResizeObserver(schedule);
	observer.observe(preview);
	preview.dataset.uiInspect = "";
	preview.addEventListener(
		"focusin",
		() => {
			if (document.activeElement && preview.contains(document.activeElement)) {
				hovered = document.activeElement;
				schedule();
			}
		},
		options,
	);
	preview.addEventListener(
		"focusout",
		() => {
			hovered = null;
			schedule();
		},
		options,
	);
	preview.addEventListener(
		"pointermove",
		(event) => {
			const hit = target(event);
			if (hovered === hit && measure === event.altKey) {
				return;
			}
			hovered = hit;
			measure = event.altKey;
			schedule();
		},
		options,
	);
	preview.addEventListener(
		"pointerleave",
		() => {
			hovered = null;
			schedule();
		},
		options,
	);
	preview.addEventListener(
		"pointerdown",
		(event) => {
			event.preventDefault();
			event.stopPropagation();
		},
		{ ...options, capture: true },
	);
	preview.addEventListener(
		"click",
		(event) => {
			if (event.detail === 0) {
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			const hit = target(event);
			selected = hit === selected ? null : hit;
			hovered = hit;
			schedule();
		},
		{ ...options, capture: true },
	);
	document.addEventListener(
		"keydown",
		(event) => {
			if (event.key === "Escape") {
				selected = null;
				hovered = null;
			}
			measure = event.altKey;
			schedule();
		},
		options,
	);
	document.addEventListener(
		"keyup",
		(event) => {
			measure = event.altKey;
			schedule();
		},
		options,
	);
	window.addEventListener("resize", schedule, options);
	window.addEventListener(
		"scroll",
		() => {
			hovered = null;
			schedule();
		},
		{ ...options, capture: true },
	);
	draw();
	return () => {
		controller.abort();
		cancelAnimationFrame(frame);
		layer.remove();
		status.remove();
		if (!rail.childElementCount) {
			rail.remove();
		}
		observer.disconnect();
		delete preview.dataset.uiInspect;
	};
}
