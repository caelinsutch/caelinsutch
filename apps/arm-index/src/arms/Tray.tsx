import { Collapsible, Button, CloseButton } from "@caelinsutch/ui";
import { DownLine } from "@caelinsutch/ui/icons";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Photo, money } from "./parts";
import data from "./data.json";

type Props = {
	items: Array<number>;
	toggle: (i: number) => void;
	confirm: () => void;
};
export default function Tray({ items, toggle, confirm }: Props) {
	const [expanded, set] = useState(false);
	const dock = useRef<HTMLElement>(null);
	const trigger = useRef<HTMLDivElement>(null);
	const open = expanded && items.length > 0;
	useEffect(() => {
		if (!open) {
			return;
		}
		function outside(e: PointerEvent) {
			if (
				dock.current &&
				!e.composedPath().includes(dock.current) &&
				!document.querySelector("[role=dialog][data-open]")
			) {
				set(false);
			}
		}
		function key(e: KeyboardEvent) {
			if (e.key === "Escape" && !document.querySelector("[role=dialog][data-open]")) {
				set(false);
			}
		}
		document.addEventListener("pointerdown", outside);
		document.addEventListener("keydown", key);
		return () => {
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("keydown", key);
		};
	}, [open]);
	const wasOpen = useRef(false);
	useLayoutEffect(() => {
		if (open && document.body.dataset.input === "keyboard") {
			dock.current
				?.querySelector<HTMLButtonElement>(".collectionActions button")
				?.focus({ preventScroll: true });
		} else if (!open && wasOpen.current && document.body.dataset.input === "keyboard") {
			trigger.current?.querySelector("button")?.focus({ preventScroll: true });
		}
		wasOpen.current = open;
	}, [open]);
	const panelStyle: CSSProperties & { "--detail-height": string; "--pill-width": string } = {
		"--pill-width": 144 + Math.max(0, Math.min(3, items.length) - 1) * 19 + "px",
		"--detail-height":
			"calc(" +
			Math.min(5, items.length) * 64 +
			"px + var(--button-compact) + var(--spacing-12) + 1px)",
	};
	function collapse() {
		set(false);
	}
	return (
		<aside
			ref={dock}
			className={"work-dock tray" + (open ? " expanded" : "")}
			aria-label="Comparison tray"
			inert={!items.length}
		>
			<Collapsible.Root open={open} onOpenChange={set} className="work-panel" style={panelStyle}>
				<div ref={trigger} className="badgeTrigger" inert={open}>
					<Collapsible.Trigger render={<Button size="compact" variant="tertiary" />}>
						<span className="inline">
							<span className="trayPreview" aria-hidden="true">
								{items.slice(-3).map((i) => (
									<Photo key={i} i={i} small />
								))}
							</span>
							<span aria-live="polite" aria-atomic="true">
								<span className="count" key={items.length}>
									{items.length}
								</span>{" "}
								selected
							</span>
							<DownLine ssr size="inline" />
						</span>
					</Collapsible.Trigger>
				</div>
				<Collapsible.Panel keepMounted className="collection" inert={!open}>
					<div className="collectionList">
						{items.map((i, n) => (
							<div
								key={i}
								className="collected"
								style={{ transitionDelay: open ? 100 + Math.min(n, 4) * 30 + "ms" : "0ms" }}
							>
								<Photo i={i} small />
								<div>
									<strong>{data[i].model}</strong>
									{data[i].brand}
								</div>
								<span>{money(i)}</span>
								<CloseButton
									label={"Remove " + data[i].model}
									onClick={() => {
										if (items.length === 1) {
											set(false);
										}
										toggle(i);
									}}
								/>
							</div>
						))}
					</div>
					<div className="collectionActions">
						<Button size="compact" variant="tertiary" onClick={collapse}>
							Close
						</Button>
						<Button size="compact" disabled={items.length < 2} onClick={confirm}>
							Compare
						</Button>
					</div>
				</Collapsible.Panel>
			</Collapsible.Root>
		</aside>
	);
}
