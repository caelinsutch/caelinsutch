import { ResponsiveDialog, Button, Combobox, CloseButton } from "@caelinsutch/ui";
import { Search, AddLine, LeftLine, RightLine } from "@caelinsutch/ui/icons";
import {
	lazy,
	Suspense,
	useState,
	useEffectEvent,
	useSyncExternalStore,
	useRef,
	useEffect,
	useLayoutEffect,
} from "react";
import { flushSync } from "react-dom";
import { animateAddition } from "./transition";
import type { RefObject } from "react";
import { readFilters, writeFilters, FilterPanel, matches } from "./Filters";
import { Photo, money, measurements, ModelTitle } from "./parts";
import type { GridCamera } from "./Browse";
import Stack from "./Stack";
import data from "./data.json";
import Tray from "./Tray";
import "./style.css";

const Grid = lazy(() => import("./Browse"));
type Mode = "Stack" | "Grid";
function morph(change: () => void) {
	if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
		change();
		return;
	}
	document.startViewTransition(() => flushSync(change));
}
function subscribe(refresh: () => void) {
	window.addEventListener("popstate", refresh);
	window.addEventListener("armschange", refresh);
	return () => {
		window.removeEventListener("popstate", refresh);
		window.removeEventListener("armschange", refresh);
	};
}
function fromId(id: string | null) {
	return data.findIndex((arm) => arm.id === id);
}
function names(items: Array<number>) {
	return items.map((i) => data[i].id).join(",");
}
function motion() {
	return (
		document.body.dataset.input !== "keyboard" &&
		!matchMedia("(prefers-reduced-motion: reduce)").matches
	);
}

function Comparison({
	beforeAddRef,
	items,
	add,
	remove,
}: {
	items: Array<number>;
	beforeAddRef: RefObject<Array<DOMRect> | null>;
	add: () => void;
	remove: (i: number) => void;
}) {
	const stage = useRef<HTMLElement>(null);
	const rail = useRef<HTMLDivElement>(null);
	const [initial] = useState(items);
	const [edges, setEdges] = useState({ start: true, end: true });
	useLayoutEffect(() => {
		const el = rail.current;
		if (!el) {
			return;
		}
		// Animated transforms temporarily extend scrollWidth beyond the last column.
		const last = el.querySelector<HTMLElement>(".column:last-child");
		const measure = () => {
			const inset = Number.parseFloat(getComputedStyle(el).paddingRight);
			const end = last ? last.offsetLeft + last.offsetWidth + inset : el.scrollWidth;
			const left = Math.max(0, el.scrollLeft);
			const right = Math.max(0, end - el.clientWidth - left);
			// Only soften columns that are actually clipped. An aligned price or
			// name should stay legible even when another column is offscreen.
			const width = last?.offsetWidth ?? 0;
			const stride = width + Number.parseFloat(getComputedStyle(el).columnGap);
			const fade = (distance: number) => {
				const cut = Math.max(0, distance - inset) % stride;
				return Math.max(0, Math.min(68, el.clientWidth * 0.09, cut * 2, (width - cut) * 2)) + "px";
			};
			el.style.setProperty("--fade-left", fade(left));
			el.style.setProperty("--fade-right", fade(right));
			const start = left < 2;
			const atEnd = right < 2;
			setEdges((old) => (old.start === start && old.end === atEnd ? old : { start, end: atEnd }));
		};
		const before = beforeAddRef.current;
		beforeAddRef.current = null;
		const stop = before && animateAddition(el, before);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		el.addEventListener("scroll", measure);
		return () => {
			stop?.();
			observer.disconnect();
			el.removeEventListener("scroll", measure);
		};
	}, [items.length, beforeAddRef]);
	useEffect(() => {
		const surface = stage.current;
		const el = rail.current;
		if (!surface || !el) {
			return;
		}
		const wheel = (event: WheelEvent) => {
			if (
				event.ctrlKey ||
				event.defaultPrevented ||
				Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
				el.scrollWidth <= el.clientWidth + 1
			) {
				return;
			}
			// Let short viewports scroll through the specifications before changing columns.
			const vertical =
				event.deltaY > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
			if (vertical > 1 && event.composedPath().includes(el)) {
				return;
			}
			event.preventDefault();
			const unit =
				event.deltaMode === WheelEvent.DOM_DELTA_LINE
					? 16
					: event.deltaMode === WheelEvent.DOM_DELTA_PAGE
						? el.clientWidth
						: 1;
			el.scrollLeft += event.deltaY * unit;
		};
		surface.addEventListener("wheel", wheel, { passive: false });
		return () => surface.removeEventListener("wheel", wheel);
	}, []);
	function shift(d: number) {
		const el = rail.current;
		if (el) {
			el.scrollBy({
				left:
					d *
					((el.querySelector("article")?.getBoundingClientRect().width ?? 300) +
						Number.parseFloat(getComputedStyle(el).columnGap)),
				behavior: motion() ? "smooth" : "instant",
			});
		}
	}
	return (
		<>
			<main ref={stage} className="comparison">
				<div
					className="rail"
					tabIndex={0}
					aria-label="Selected arms"
					ref={rail}
					data-count={items.length}
				>
					{items.map((i, order) => (
						<article
							className="column"
							data-initial={initial[order] === i || undefined}
							key={i}
							style={{
								viewTransitionName: "robot-" + i,
								animationDelay: Math.min(4, order) * 45 + "ms",
							}}
						>
							<div className="product compareImage">
								<Photo i={i} />
							</div>
							<div className="detailHead">
								<ModelTitle i={i} />
								<div className="removeArm">
									<CloseButton
										label={"Remove " + data[i].model}
										onClick={(event) => {
											const column = event.currentTarget.closest("article");
											if (column) {
												column.style.viewTransitionName = "departing-arm";
											}
											morph(() => remove(i));
										}}
									/>
								</div>
							</div>
							<dl>
								{measurements(i).map(([label, value]) => (
									<div key={label}>
										<dt>{label}</dt>
										<dd>{value}</dd>
									</div>
								))}
							</dl>
						</article>
					))}
				</div>
				<div className="railActions">
					<div className="railArrows" inert={edges.start && edges.end}>
						<Button
							variant="secondary"
							size="sm"
							iconOnly
							disabled={edges.start}
							aria-label="Previous column"
							onClick={() => shift(-1)}
						>
							<LeftLine ssr />
						</Button>

						<Button
							variant="secondary"
							size="sm"
							iconOnly
							disabled={edges.end}
							aria-label="Next column"
							onClick={() => shift(1)}
						>
							<RightLine ssr />
						</Button>
					</div>
					<Button
						size="sm"
						variant="secondary"
						iconOnly
						disabled={items.length === data.length}
						aria-label="Add arm to comparison"
						onClick={add}
					>
						<AddLine ssr />
					</Button>
				</div>
			</main>
		</>
	);
}

export default function ArmIndex() {
	const query = useSyncExternalStore(
		subscribe,
		() => location.search,
		() => "",
	);
	const params = new URLSearchParams(query);
	const filters = readFilters(params);
	const indices = matches(filters);
	const mode: Mode = params.get("view") === "Stack" ? "Stack" : "Grid";
	const legacy = [params.get("left"), params.get("right")].filter(Boolean).join(",");
	const items = [
		...new Set(
			(params.get("tray") ?? legacy)
				.split(",")
				.map(fromId)
				.filter((i) => i >= 0),
		),
	];
	const comparing = (params.has("compare") || !!params.get("right")) && items.length >= 2;
	const focused = fromId(params.get("arm") ?? params.get("left"));
	const current = indices.includes(focused) ? focused : indices[0];

	const [open, setOpen] = useState(false);
	const input = useRef<HTMLInputElement>(null);
	const [snapshot, save] = useState<GridCamera | null>(null);
	const camera = useRef<GridCamera | null>(null);
	const beforeAddRef = useRef<Array<DOMRect> | null>(null);
	const origin = useRef<DOMRect | null>(null);
	useEffect(() => {
		const keyboard = () => {
			document.body.dataset.input = "keyboard";
		};
		const pointer = () => {
			document.body.dataset.input = "pointer";
		};
		const viewport = window.visualViewport;
		const size = () => {
			if (viewport) {
				document.body.style.setProperty("--visible-height", viewport.height + "px");
				document.body.style.setProperty(
					"--keyboard-offset",
					Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + "px",
				);
			}
		};
		size();
		viewport?.addEventListener("resize", size);
		viewport?.addEventListener("scroll", size);
		window.addEventListener("keydown", keyboard, true);
		window.addEventListener("pointerdown", pointer, true);
		window.addEventListener("wheel", pointer, { capture: true, passive: true });
		return () => {
			viewport?.removeEventListener("resize", size);
			viewport?.removeEventListener("scroll", size);
			window.removeEventListener("keydown", keyboard, true);
			window.removeEventListener("pointerdown", pointer, true);
			window.removeEventListener("wheel", pointer, true);
		};
	}, []);
	function update(changes: Record<string, string | null>, push = false, nextFilters = filters) {
		const url = new URL(location.href);
		writeFilters(url.searchParams, nextFilters);
		url.searchParams.delete("left");
		url.searchParams.delete("right");
		const state = {
			tray: names(items),
			arm: data[current]?.id,
			compare: comparing ? "1" : null,
			...changes,
		};
		for (const [key, value] of Object.entries(state)) {
			if (value) {
				url.searchParams.set(key, value);
			} else {
				url.searchParams.delete(key);
			}
		}
		if (push) {
			history.pushState(history.state, "", url);
		} else {
			history.replaceState(history.state, "", url);
		}
		window.dispatchEvent(new Event("armschange"));
	}
	function toggle(i: number) {
		const selected = items.includes(i);
		const next = selected ? items.filter((n) => n !== i) : [...items, i];
		update({ tray: names(next), compare: comparing && next.length >= 2 ? "1" : null });
	}
	function pick() {
		setOpen(true);
	}
	const shortcut = useEffectEvent((e: KeyboardEvent) => {
		if (
			open ||
			e.defaultPrevented ||
			e.isComposing ||
			e.repeat ||
			document.querySelector("[role=dialog],.tray.expanded")
		) {
			return;
		}
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
			e.preventDefault();
			pick();
			return;
		}
		if (e.key === "Escape") {
			e.preventDefault();
			if (comparing) {
				back();
			} else if (mode === "Stack") {
				switchView("Grid");
			}
		}
		if (
			e.key === "Enter" &&
			!comparing &&
			mode === "Grid" &&
			!document.activeElement?.closest("button,input,a")
		) {
			// Measure the rendered images so panning, zoom and repeated tiles are all accounted for.
			let nearest: HTMLElement | undefined;
			let distance = Infinity;
			for (const tile of document.querySelectorAll<HTMLElement>(".grid .model[data-arm]")) {
				const rect = tile.getBoundingClientRect();
				const d = Math.hypot(
					rect.left + rect.width / 2 - window.innerWidth / 2,
					rect.top + rect.height / 2 - window.innerHeight / 2,
				);
				if (d < distance) {
					distance = d;
					nearest = tile;
				}
			}
			if (nearest) {
				switchView("Stack", Number(nearest.dataset.arm), nearest);
			}
		}
	});
	useEffect(() => {
		const listener = (e: KeyboardEvent) => shortcut(e);
		window.addEventListener("keydown", listener, true);
		return () => window.removeEventListener("keydown", listener, true);
	}, []);
	function back() {
		morph(() => update({ compare: null }));
	}
	function confirm() {
		if (mode === "Grid") {
			save(camera.current);
		}
		const order =
			mode === "Stack" && items.includes(current)
				? [current, ...items.filter((i) => i !== current)]
				: items;
		morph(() => update({ compare: "1", tray: names(order) }, true));
	}
	function switchView(view: Mode, i = current, tile?: Element) {
		if (mode === "Grid" && view === "Stack") {
			save(camera.current);
		}
		if (view !== mode && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			const from =
				view === "Grid"
					? document.querySelector(".product")
					: (tile ?? document.querySelector('.model[data-arm="' + i + '"]'));
			origin.current = from?.getBoundingClientRect() ?? null;
		}
		update({ view, arm: data[i]?.id });
	}
	function show(i: number) {
		if (comparing) {
			beforeAddRef.current = Array.from(document.querySelectorAll(".rail .column"), (column) =>
				column.getBoundingClientRect(),
			);
			toggle(i);
		} else {
			switchView("Stack", i);
		}
		setOpen(false);
	}
	const results = comparing ? indices.filter((i) => !items.includes(i)) : indices;
	return (
		<>
			<header className="browseHead">
				<h1>
					<Button
						variant="plain"
						className="home"
						aria-label={comparing ? "Back to browsing" : "Arm Index grid"}
						onClick={() => {
							if (comparing) {
								back();
							} else if (mode === "Stack") {
								switchView("Grid");
							}
						}}
					>
						Arm Index<sup>{indices.length}</sup>
					</Button>
				</h1>
				<div className="actions">
					<Button
						size="md"
						variant="tertiary"
						iconOnly
						aria-label="Search arms"
						aria-keyshortcuts="Meta+K Control+K"
						onClick={pick}
					>
						<Search ssr />
					</Button>
					<FilterPanel
						value={filters}
						apply={(f) => {
							const result = matches(f);
							save(null);
							update(
								{
									arm: comparing
										? data[current]?.id
										: data[
												result.includes(current) && f.sort === filters.sort ? current : result[0]
											]?.id,
								},
								false,
								f,
							);
						}}
					/>
				</div>
			</header>
			{comparing ? (
				<Comparison beforeAddRef={beforeAddRef} add={pick} items={items} remove={toggle} />
			) : (
				<>
					{!indices.length ? (
						<main className="empty">
							<p>No matching arms</p>
							<Button
								size="compact"
								onClick={() => update({ arm: null }, false, readFilters(new URLSearchParams()))}
							>
								Clear filters
							</Button>
						</main>
					) : mode === "Stack" ? (
						<Stack
							origin={origin}
							i={current}
							indices={indices}
							change={show}
							toggle={toggle}
							selected={items.includes(current)}
						/>
					) : (
						<Suspense fallback={null}>
							<Grid
								key={indices.join(",")}
								snapshot={snapshot}
								cameraRef={camera}
								origin={origin}
								current={current}
								indices={indices}
								open={(i, el) => switchView("Stack", i, el)}
								items={items}
								toggle={toggle}
							/>
						</Suspense>
					)}
					<Tray items={items} toggle={toggle} confirm={confirm} />
				</>
			)}
			<Combobox.Root
				inline
				open
				autoHighlight
				items={results}
				itemToStringLabel={(i: number) => data[i].model + " " + data[i].brand}
				onValueChange={(i) => {
					if (i !== null) {
						show(i);
					}
				}}
			>
				<ResponsiveDialog
					className="ui-commands palette"
					title={comparing ? "Add to comparison" : "Search arms"}
					initialFocus={input}
					open={open}
					onOpenChange={setOpen}
					heading={
						<>
							<Search ssr />
							<Combobox.Input
								ref={input}
								aria-label="Search arms and brands"
								placeholder={comparing ? "Add to comparison…" : "Search arms and brands…"}
							/>
						</>
					}
				>
					<Combobox.Empty className="noResults">No matching arms</Combobox.Empty>
					<Combobox.List className="results">
						{(i: number) => (
							<Combobox.Item className="choice" key={i} value={i}>
								<Photo i={i} small />
								<span>
									<strong>{data[i].model}</strong>
									{data[i].brand}
								</span>
								<small>{money(i)}</small>
								{comparing && <AddLine ssr />}
							</Combobox.Item>
						)}
					</Combobox.List>
				</ResponsiveDialog>
			</Combobox.Root>
		</>
	);
}
