import { photoMotion } from "./photo-motion";

export function mountLoop(rail: HTMLElement) {
	const slides = [...rail.querySelectorAll<HTMLAnchorElement>(".slide")];
	const keys = document.querySelector("#photo-keys");
	if (keys) {
		keys.textContent = "Use left and right arrows to change photos. Press Enter to enlarge.";
	}
	for (const slide of slides) {
		slide.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight");
	}
	const count = slides.length;
	const wrap = (index: number) => ((index % count) + count) % count;
	const motion = matchMedia("(prefers-reduced-motion: no-preference)");
	const cleanup = photoMotion(rail, slides);
	// Grow the scrollable space ahead of the viewport. Only nearby links stay mounted.
	const radius = 6;
	let current = count * 50;
	let step = 0;

	let timer: number;
	let frame = 0;
	let speed = 0;
	let previous = 0;
	function render(index: number) {
		const start = index - radius;
		const end = index + radius;

		for (let i = 0; i < count; i++) {
			const slot = wrap(i - start);
			const slide = slides[i];
			if (slot > end - start) {
				slide.remove();
				continue;
			}
			slide.style.order = String(slot);
			slide.style.marginInlineStart = slot === 0 ? start * step + "px" : "";
			slide.tabIndex = i === wrap(index) ? 0 : -1;
			if (!slide.isConnected) {
				rail.append(slide);
			}
		}
		current = index;
	}
	function measure() {
		const width = rail.querySelector(".slide")?.getBoundingClientRect().width;
		if (!width) {
			return;
		}
		const next = width + Number.parseFloat(getComputedStyle(rail).columnGap);
		if (next === step) {
			return;
		}
		step = next;
		render(current);
		rail.scrollLeft = current * step;
	}
	function stop() {
		cancelAnimationFrame(frame);
		clearTimeout(timer);
		frame = 0;
		speed = 0;
	}
	function move(index: number) {
		stop();

		rail.scrollTo({ left: index * step, behavior: motion.matches ? "smooth" : "instant" });
	}
	function settle() {
		if (frame || !step) {
			return;
		}
		if (current < radius * 2 || current * step > 10_000_000) {
			const rebased = count * 50 + wrap(current);
			render(rebased);
			rail.scrollLeft = rebased * step;
		}

		if (Math.abs(rail.scrollLeft - current * step) > 1) {
			move(current);
		}
	}
	const controller = new AbortController();
	const { signal } = controller;
	measure();
	const resize = new ResizeObserver(measure);
	resize.observe(rail);
	rail.addEventListener(
		"scroll",
		() => {
			const index = Math.round(rail.scrollLeft / step);
			if (index !== current) {
				render(index);
			}
			clearTimeout(timer);
			if (!frame) {
				timer = window.setTimeout(settle, 160);
			}
		},
		{ signal },
	);
	rail.addEventListener("pointerdown", stop, { signal });
	rail.addEventListener(
		"keydown",
		(event) => {
			if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
				return;
			}
			event.preventDefault();
			const next = current + (event.key === "ArrowLeft" ? -1 : 1);
			slides[wrap(next)].focus({ preventScroll: true });
			move(next);
		},
		{ signal },
	);
	// Let touch scrolling keep the browser's inertia. Decay horizontal wheel impulses over time.
	function coast(now: number) {
		const elapsed = Math.min(40, now - previous);
		previous = now;
		rail.scrollLeft += speed * elapsed;
		speed *= Math.exp(-elapsed / 155);
		if (Math.abs(speed) > 0.035) {
			frame = requestAnimationFrame(coast);
		} else {
			move(Math.round(rail.scrollLeft / step));
		}
	}
	rail.addEventListener(
		"wheel",
		(event) => {
			if (event.ctrlKey || !motion.matches || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
				return;
			}
			event.preventDefault();
			const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? step : 1;
			speed = Math.max(-3, Math.min(3, speed + (event.deltaX * unit) / 120));
			if (!frame) {
				previous = performance.now();
				frame = requestAnimationFrame(coast);
			}
		},
		{ passive: false, signal },
	);
	return () => {
		stop();
		controller.abort();
		resize.disconnect();
		cleanup();
	};
}
