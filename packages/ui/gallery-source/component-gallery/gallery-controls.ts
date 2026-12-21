import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { z } from "zod";

/**
 * Per-entry options in the gallery chrome, outside the frame, so they stay put on resize; entries
 * read them with `useGalleryControl`, or from the query string in a new window.
 */
/** Hides a control while another control has `value` and the frame is at least `minFrameWidth`. */
type GalleryControlHiddenWhen = {
	control: string;
	value: GalleryControlValue;
	minFrameWidth: number;
};

export type GallerySwitchControl = {
	kind: "switch";
	id: string;
	label: string;
	initial: boolean;
	hiddenWhen?: GalleryControlHiddenWhen;
};

export type GalleryOptionsControl<V extends string | number = string | number> = {
	kind: "options";
	id: string;
	label: string;
	initial: V;
	options: ReadonlyArray<{ value: V; label: string }>;
	hiddenWhen?: GalleryControlHiddenWhen;
	/** `card` shows the choice as a dropdown in the preview card's top-left corner, not in settings. */
	placement?: "card";
};

export type GalleryControl = GallerySwitchControl | GalleryOptionsControl;

export type GalleryControlValue = string | number | boolean;

export type GalleryControlValues = Readonly<Record<string, GalleryControlValue>>;

const READY_TYPE = "america-gallery-ready";
const VALUES_TYPE = "america-gallery-controls";
const readyMessageSchema = z.object({ type: z.literal(READY_TYPE) });

const valuesMessageSchema = z.object({
	type: z.literal(VALUES_TYPE),
	values: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});

export function parseControlValue(
	control: GallerySwitchControl,
	raw: GalleryControlValue | null | undefined,
): boolean | undefined;
export function parseControlValue<V extends string | number>(
	control: GalleryOptionsControl<V>,
	raw: GalleryControlValue | null | undefined,
): V | undefined;
export function parseControlValue(
	control: GalleryControl,
	raw: GalleryControlValue | null | undefined,
): GalleryControlValue | undefined;
export function parseControlValue(
	control: GalleryControl,
	raw: GalleryControlValue | null | undefined,
): GalleryControlValue | undefined {
	if (control.kind === "switch") {
		if (raw === true || raw === "on") {
			return true;
		}

		if (raw === false || raw === "off") {
			return false;
		}

		return undefined;
	}

	if (raw === null || raw === undefined) {
		return undefined;
	}

	return control.options.find((option) => String(option.value) === String(raw))?.value;
}

export function initialControlValues(
	controls: ReadonlyArray<GalleryControl>,
): Record<string, GalleryControlValue> {
	return Object.fromEntries(controls.map((control) => [control.id, control.initial]));
}

export function isControlHidden(
	control: GalleryControl,
	values: GalleryControlValues,
	frameWidth: number | null,
): boolean {
	const rule = control.hiddenWhen;

	if (!rule || frameWidth === null || frameWidth < rule.minFrameWidth) {
		return false;
	}

	return values[rule.control] === rule.value;
}

/** The query string that reproduces `values` when an entry is opened on its own. */
export function controlSearch(
	controls: ReadonlyArray<GalleryControl>,
	values: GalleryControlValues,
): string {
	const params = new URLSearchParams();

	for (const control of controls) {
		const parsed = parseControlValue(control, values[control.id]);

		if (parsed === undefined) {
			continue;
		}
		params.set(control.id, control.kind === "switch" ? (parsed ? "on" : "off") : String(parsed));
	}

	const search = params.toString();

	return search ? `?${search}` : "";
}

/** Gallery side: keeps the frame's entry in step with `values`, including after it reloads. */
export function useGalleryControlHost(
	frameRef: RefObject<HTMLIFrameElement | null>,
	values: GalleryControlValues,
): void {
	useEffect(() => {
		const post = () =>
			frameRef.current?.contentWindow?.postMessage(
				{ type: VALUES_TYPE, values },
				window.location.origin,
			);

		// A hydrating entry announces itself, since it may miss values posted before it listened.
		const receive = (event: MessageEvent) => {
			if (event.origin !== window.location.origin) {
				return;
			}

			if (event.source !== frameRef.current?.contentWindow) {
				return;
			}

			if (readyMessageSchema.safeParse(event.data).success) {
				post();
			}
		};

		window.addEventListener("message", receive);
		post();

		return () => window.removeEventListener("message", receive);
	}, [frameRef, values]);
}

/** Entry side: the control's current value, set by the gallery or the query string. */
export function useGalleryControl(control: GallerySwitchControl): boolean;
export function useGalleryControl<V extends string | number>(control: GalleryOptionsControl<V>): V;
export function useGalleryControl(control: GalleryControl): GalleryControlValue {
	const [value, setValue] = useState<GalleryControlValue>(
		() =>
			parseControlValue(control, new URLSearchParams(window.location.search).get(control.id)) ??
			control.initial,
	);
	useEffect(() => {
		// Other scripts post messages too; anything that is not the gallery's is not for us.
		const receive = (event: MessageEvent) => {
			if (event.origin !== window.location.origin || event.source !== window.parent) {
				return;
			}
			const message = valuesMessageSchema.safeParse(event.data);

			if (!message.success) {
				return;
			}
			const next = parseControlValue(control, message.data.values[control.id]);

			if (next !== undefined) {
				setValue(next);
			}
		};

		window.addEventListener("message", receive);

		if (window.parent !== window) {
			window.parent.postMessage({ type: READY_TYPE }, window.location.origin);
		}

		return () => window.removeEventListener("message", receive);
	}, [control]);

	return value;
}
