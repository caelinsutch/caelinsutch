import { Select, Switch } from "./index";
import { createContext, useContext, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
export type GalleryOptionsControl<T extends string | number = string | number> = {
	kind: "options";
	id: string;
	label: string;
	initial: T;
	options: ReadonlyArray<{ label: string; value: T }>;
	placement?: "card";
};
type Toggle = { kind: "switch"; id: string; label: string; initial: boolean };
export type GalleryControl = GalleryOptionsControl | Toggle;
const Settings = createContext<ReadonlyArray<GalleryControl>>([]);
const Values = createContext<URLSearchParams>(new URLSearchParams());
function read(control: GalleryControl, params: URLSearchParams) {
	const raw = params.get(control.id);
	if (control.kind === "switch") {
		return raw === "on" || (raw !== "off" && control.initial);
	}
	return control.options.find((option) => String(option.value) === raw)?.value ?? control.initial;
}
export function useGalleryControl(control: Toggle): boolean;
export function useGalleryControl<T extends string | number>(control: GalleryOptionsControl<T>): T;
export function useGalleryControl(control: GalleryControl) {
	return read(control, useContext(Values));
}

function subscribe(change: () => void) {
	window.addEventListener("gallery-change", change);
	window.addEventListener("popstate", change);
	return () => {
		window.removeEventListener("gallery-change", change);
		window.removeEventListener("popstate", change);
	};
}
function update(id: string, value: string) {
	const next = new URLSearchParams(location.search);
	next.set(id, value);

	history.replaceState(null, "", location.pathname + "?" + next + location.hash);
	window.dispatchEvent(new Event("gallery-change"));
}

export function Controls({
	controls,
	children,
}: {
	controls: ReadonlyArray<GalleryControl>;
	children: ReactNode;
}) {
	const search = useSyncExternalStore(
		subscribe,
		() => location.search,
		() => "",
	);
	const values = new URLSearchParams(search);
	return (
		<Values.Provider value={values}>
			<Settings.Provider value={controls}>{children}</Settings.Provider>
		</Values.Provider>
	);
}

export function PreviewControls() {
	const controls = useContext(Settings);
	const values = useContext(Values);
	if (!controls.length) {
		return null;
	}
	return (
		<div className="options preview-controls">
			{controls.map((c) =>
				c.kind === "switch" ? (
					<Switch
						key={c.id}
						label={c.label}
						checked={Boolean(read(c, values))}
						onChange={(checked) => update(c.id, checked ? "on" : "off")}
					/>
				) : (
					<Select
						key={c.id}
						aria-label={c.label}
						size="compact"
						value={String(read(c, values))}
						onChange={(value) => update(c.id, value)}
						options={c.options.map(({ label, value }) => ({ label, value: String(value) }))}
					/>
				),
			)}
		</div>
	);
}
