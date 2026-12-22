export function mountDetailsDock(signal: AbortSignal, beforeExpand?: () => void) {
	const dock = document.querySelector<HTMLElement>(".work-dock");
	const toggle = document.querySelector<HTMLButtonElement>(".work-toggle");
	const content = document.querySelector<HTMLElement>("#work-details");
	const dismiss = document.querySelector<HTMLButtonElement>(".work-close");
	if (!dock || !toggle || !content || !dismiss) {
		return;
	}
	const close = () => {
		const restore = content.contains(document.activeElement);
		dock.classList.remove("expanded");
		toggle.setAttribute("aria-expanded", "false");
		toggle.inert = false;
		content.inert = true;
		if (restore) {
			toggle.focus({ preventScroll: true });
		}
	};
	const measure = () => {
		const label = dock.querySelector<HTMLElement>('.work-labels [aria-hidden="false"]');
		if (!label) {
			return;
		}
		const width = label.offsetWidth;
		dock.style.setProperty("--label-width", width + "px");
		dock.style.setProperty("--pill-width", width + 42 + "px");
		dock.style.setProperty("--detail-height", content.scrollHeight + "px");
	};
	const expand = () => {
		beforeExpand?.();
		measure();
		if (!content.inert) {
			close();
			return;
		}
		dock.classList.add("expanded");
		toggle.setAttribute("aria-expanded", "true");
		toggle.inert = true;
		content.inert = false;
		dismiss.focus({ preventScroll: true });
	};
	void document.fonts?.ready.then(measure);
	toggle.addEventListener("click", expand, { signal });
	dismiss.addEventListener("click", close, { signal });
	document.addEventListener(
		"click",
		(event) => {
			if (!event.composedPath().includes(dock)) {
				close();
			}
		},
		{ signal },
	);
	document.addEventListener(
		"keydown",
		(event) => {
			if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
				close();
				toggle.focus({ preventScroll: true });
			}
		},
		{ signal },
	);
	window.addEventListener("resize", measure, { signal });
	return { dock, close, measure };
}
export function mountSceneDock() {
	if (window.self !== window.top) {
		return;
	}
	const controller = new AbortController();
	const controls = mountDetailsDock(controller.signal);
	if (!controls) {
		return;
	}
	const { dock, measure } = controls;
	const label = dock.querySelector(".work-labels [data-project]");
	label?.classList.add("current");
	label?.setAttribute("aria-hidden", "false");
	dock.querySelector("#work-details [data-project]")?.removeAttribute("hidden");
	measure();
	dock.inert = false;
}
