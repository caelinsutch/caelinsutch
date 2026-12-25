import { saveSidebar, restoreSidebar } from "./sidebar";
import { attachScrollFade } from "./scroll-fade";
import { createInspector } from "./inspection";
import type { mountOverlays } from "./GalleryOverlays";
function required<T extends HTMLElement = HTMLElement>(selector: string): T {
	const node = document.querySelector<T>(selector);
	if (!node) {
		throw new Error("Missing gallery element " + selector);
	}
	return node;
}
export function setup() {
	const sidebar = required("#sidebar");
	const nav = required("#sidebar nav");
	restoreSidebar(nav);
	window.addEventListener("pagehide", () => saveSidebar(nav));
	attachScrollFade(nav);
	let overlays: Promise<ReturnType<typeof mountOverlays>> | undefined;
	let current = "";
	async function toggle(next: string) {
		current = current === next ? "" : next;
		overlays ??= import("./GalleryOverlays").then((module) => module.mountOverlays());
		const show = await overlays;
		show(current, () => {
			current = "";
		});
	}
	required("#search").onclick = () => toggle("search");
	required("#menu").onclick = () => toggle("menu");
	matchMedia("(max-width: 767px)").addEventListener("change", () => {
		if (current === "menu") {
			void toggle("");
		} else {
			restoreSidebar(nav);
		}
	});
	document.addEventListener("keydown", (event) => {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
			event.preventDefault();
			if (!event.repeat) {
				void toggle("search");
			}
		}
	});
	const themes = sidebar.querySelectorAll<HTMLButtonElement>("[data-mode]");
	function apply(theme: string) {
		document.documentElement.dataset.theme = theme;
		for (const button of themes) {
			button.setAttribute("aria-pressed", String(button.dataset.mode === theme));
		}
	}
	apply(document.documentElement.dataset.theme ?? "light");
	for (const button of themes) {
		button.onclick = () => {
			apply(button.dataset.mode ?? "light");
			try {
				localStorage.setItem("caelin:theme", button.dataset.mode ?? "light");
			} catch {
				/* Storage may be unavailable. */
			}
		};
	}

	const preview = required("#preview");
	const params = new URLSearchParams(location.search);
	// Astro prerenders the toggles. Keep the gallery shell free of React hydration.
	const inspector = createInspector(preview);
	for (const key of ["grid", "specs"] as const) {
		const button = required<HTMLButtonElement>("#" + key);
		const storage = "caelin:" + key;
		let enabled = params.get(key) === "on";
		try {
			if (!params.has(key)) {
				enabled = localStorage.getItem(storage) === "on";
			}
		} catch {
			/* Private browsing */
		}
		function applyMode() {
			button.setAttribute("aria-pressed", String(enabled));
			button.toggleAttribute("data-pressed", enabled);
			void inspector.set(key, enabled);
		}
		applyMode();
		button.onclick = () => {
			enabled = !enabled;
			try {
				localStorage.setItem(storage, enabled ? "on" : "off");
			} catch {
				/* Private browsing */
			}
			const next = new URL(location.href);
			if (enabled) {
				next.searchParams.set(key, "on");
			} else {
				next.searchParams.delete(key);
			}
			history.replaceState(null, "", next);
			applyMode();
		};
	}
}
