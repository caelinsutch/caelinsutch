import "./theme.css";
import "./grid.css";

export type InspectionMode = "grid" | "specs";

/** Attach to a block container. State and persistence belong to the caller. */
export function createInspector(target: HTMLElement) {
	let disposed = false;
	let measuring = false;
	let stop: (() => void) | undefined;
	let grid: HTMLElement | undefined;
	const positioned = getComputedStyle(target).position === "static";

	function showGrid(enabled: boolean) {
		if (enabled && !grid) {
			if (positioned) {
				target.setAttribute("data-ui-grid-host", "");
			}
			grid = document.createElement("div");
			grid.className = "ui-grid-layer";
			grid.setAttribute("aria-hidden", "true");
			const tracks = document.createElement("div");
			tracks.className = "ui-grid ui-grid-overlay";
			for (let i = 0; i < 12; i++) {
				tracks.append(document.createElement("span"));
			}
			grid.append(tracks);
			target.append(grid);
		} else if (!enabled && grid) {
			grid.remove();
			grid = undefined;
			if (positioned) {
				target.removeAttribute("data-ui-grid-host");
			}
		}
	}

	async function set(mode: InspectionMode, enabled: boolean) {
		if (disposed) {
			return;
		}
		if (mode === "grid") {
			showGrid(enabled);
			return;
		}
		measuring = enabled;
		if (!enabled) {
			stop?.();
			stop = undefined;
			return;
		}
		const { inspect } = await import("./inspect");
		if (measuring && !disposed && !stop) {
			stop = inspect(target);
		}
	}

	return {
		set,
		dispose() {
			disposed = true;
			stop?.();
			stop = undefined;
			showGrid(false);
		},
	};
}
