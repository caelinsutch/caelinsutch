import { iconActionProps } from "./patterns";
import { Toggle } from "@base-ui/react/toggle";
import { useEffect, useRef } from "react";
import { GridIcon, Ruler } from "./streamline";
import { createInspector } from "./inspection";
import type { InspectionMode } from "./inspection";
import "./inspection-tools.css";

type Props = {
	targetId: string;
	idPrefix?: string;
	defaultGrid?: boolean;
	defaultSpecs?: boolean;
	onChange?: (mode: InspectionMode, enabled: boolean) => void;
};

/** Render outside the inspected element so the toggles always remain operable. */
export function InspectionTools({
	targetId,
	idPrefix,
	defaultGrid = false,
	defaultSpecs = false,
	onChange,
}: Props) {
	const inspector = useRef<ReturnType<typeof createInspector> | null>(null);
	const state = useRef({ grid: defaultGrid, specs: defaultSpecs });
	useEffect(() => {
		const target = document.getElementById(targetId);
		if (!target) {
			return;
		}
		const instance = createInspector(target);
		inspector.current = instance;
		void instance.set("grid", state.current.grid);
		void instance.set("specs", state.current.specs);
		return () => {
			instance.dispose();
			inspector.current = null;
		};
	}, [targetId]);
	function change(mode: InspectionMode, enabled: boolean) {
		state.current[mode] = enabled;
		void inspector.current?.set(mode, enabled);
		onChange?.(mode, enabled);
	}
	return (
		<div className="ui-inspection-tools" role="group" aria-label="Layout inspection">
			{(["grid", "specs"] as const).map((mode) => (
				<Toggle
					{...iconActionProps()}
					key={mode}
					id={idPrefix === undefined ? undefined : idPrefix + mode}
					aria-controls={targetId}
					data-mode-key={mode}
					defaultPressed={mode === "grid" ? defaultGrid : defaultSpecs}
					onPressedChange={(enabled) => change(mode, enabled)}
					aria-label={mode === "grid" ? "Layout grid" : "Specs"}
					title={
						mode === "grid"
							? "Toggle layout grid"
							: "Specs · Select an element and hold Option or Alt to measure"
					}
				>
					{mode === "grid" ? <GridIcon ssr size="action" /> : <Ruler ssr size="action" />}
				</Toggle>
			))}
		</div>
	);
}
