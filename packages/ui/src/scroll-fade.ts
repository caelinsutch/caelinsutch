import "./scroll-fade.css";

/** Enhance a static scroll container. React consumers can use ScrollFade instead. */
export function attachScrollFade(element: HTMLElement) {
	let previousTop = -1;
	let previousBottom = -1;
	let previousSize = -1;
	function update() {
		const { scrollTop, clientHeight, scrollHeight } = element;
		const remaining = scrollHeight - clientHeight - scrollTop;
		const size = Math.max(0, Math.min(Number(element.dataset.scrollFade || 32), clientHeight / 2));
		const top = Math.max(0, Math.min(size, scrollTop));
		const bottom = Math.max(0, Math.min(size, remaining));
		if (top === previousTop && bottom === previousBottom && size === previousSize) {
			return;
		}
		previousTop = top;
		previousBottom = bottom;
		previousSize = size;
		element.style.setProperty("--fade-top", top + "px");
		element.style.setProperty("--fade-bottom", bottom + "px");
		element.style.setProperty("--fade-size", size + "px");
	}
	const resize = new ResizeObserver(update);
	function observeContent() {
		resize.disconnect();
		resize.observe(element);
		for (const child of element.children) {
			resize.observe(child);
		}
		update();
	}
	const changes = new MutationObserver(observeContent);
	changes.observe(element, { childList: true });
	observeContent();
	element.addEventListener("scroll", update, { passive: true });
	return () => {
		element.removeEventListener("scroll", update);
		resize.disconnect();
		changes.disconnect();
		for (const key of ["--fade-top", "--fade-bottom", "--fade-size"]) {
			element.style.removeProperty(key);
		}
	};
}
