import { movePhoto } from "./transition";
import type { Origin } from "./transition";
import { Button } from "@caelinsutch/ui";
import { useRef, useEffect, useLayoutEffect, useState } from "react";
import { AddLine, CheckLine } from "@caelinsutch/ui/icons";
import { Photo, money } from "./parts";
import data from "./data.json";
import { createField } from "./field";
import type { Tile } from "./field";
import type { RefObject } from "react";
export type GridCamera = {
	position: { x: number; y: number };
	zoom: number;
	scrollTop: number;
	anchor: number;
	indices: string;
};
export default function Grid({
	cameraRef,
	snapshot,
	origin,
	current,
	indices,
	open,
	items,
	toggle,
}: {
	indices: Array<number>;
	origin: Origin;
	snapshot: GridCamera | null;
	cameraRef: RefObject<GridCamera | null>;
	current: number;
	open: (i: number, el: Element) => void;
	items: Array<number>;
	toggle: (i: number) => void;
}) {
	const [arriving, arrive] = useState(() => !!origin.current);
	const key = indices.join(",");
	const saved = snapshot?.indices === key ? snapshot : null;
	const restoreScroll = useRef(saved?.scrollTop ?? 0);
	const [anchor] = useState(saved?.anchor ?? current);
	const mod = (i: number) => ((i % indices.length) + indices.length) % indices.length;
	const [zoom, setZoom] = useState(saved?.zoom ?? 100);
	const [position, move] = useState(saved?.position ?? { x: 0, y: 0 });
	useLayoutEffect(() => {
		cameraRef.current = {
			position,
			zoom,
			anchor,
			indices: key,
			scrollTop: stage.current?.scrollTop ?? 0,
		};
	}, [cameraRef, position, zoom, anchor, key]);

	const card = useRef<HTMLDivElement>(null);
	function hideCard() {
		card.current?.removeAttribute("data-active");
	}
	function follow(tile: HTMLElement, x?: number, y?: number) {
		const surface = card.current;
		if (!surface) {
			return;
		}
		const rect = tile.getBoundingClientRect();
		const drift = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.06;
		const tx = tile.offsetLeft + (x === undefined ? 0 : (x - rect.left - rect.width / 2) * drift);
		const ty = tile.offsetTop + (y === undefined ? 0 : (y - rect.top - rect.height / 2) * drift);
		surface.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
		if (!surface.hasAttribute("data-active")) {
			surface.getBoundingClientRect();
			surface.setAttribute("data-active", "");
		}
	}
	const stage = useRef<HTMLElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const field = useRef<ReturnType<typeof createField>>(undefined);
	const [fallback, setFallback] = useState(false);
	const [size, resize] = useState({ w: 0, h: 0 });
	const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

	const { w, h } = size;
	// A filtered set is finite. Keep every match in the DOM exactly once, in sort order.
	const filtered = indices.length < data.length;
	const columns = Math.min(
		indices.length,
		Math.max(2, Math.round(w / Math.min(285, Math.max(200, h * 0.32)))),
	);
	const inset = Math.min(h * 0.2, w < 480 ? 58 : 84);
	const rows = filtered
		? Math.ceil(indices.length / columns)
		: Math.max(
				1,
				Math.min(
					Math.floor(indices.length / columns),
					Math.round((h - inset) / Math.max(218, w / columns)),
				),
			);
	const dx = filtered ? Math.min(282, w / columns) : ((w / columns) * zoom) / 100;
	const dy = filtered ? Math.min(300, Math.max(210, dx + 28)) : (((h - inset) / rows) * zoom) / 100;
	const fieldHeight = filtered ? Math.max(h, inset + rows * dy + 80) : h;
	const tiles: Array<Tile> = [];

	const center = Math.floor(rows / 2) * columns + Math.floor(columns / 2);
	const start = Math.max(0, indices.indexOf(anchor) - center);
	if (w && h && filtered) {
		const top = inset + (fieldHeight - inset - rows * dy - 80) / 2;
		indices.forEach((index, n) => {
			const row = Math.floor(n / columns);
			const length = Math.min(columns, indices.length - row * columns);
			tiles.push({
				index,
				key: data[index].id,
				x: (w - length * dx) / 2 + ((n % columns) + 0.5) * dx,
				y: top + (row + 0.5) * dy - 20,
				size: Math.min(dx * 0.64, dy * 0.6, dy - 90),
			});
		});
	} else if (w && h) {
		for (
			let r = position.y === 0 ? 0 : Math.floor(-position.y - inset / dy);
			r < Math.ceil((h - inset) / dy - position.y);
			r++
		) {
			for (let c = Math.floor(-position.x); c < Math.ceil(w / dx - position.x); c++) {
				tiles.push({
					key: r + "," + c,
					index: indices[mod(start + r * columns + c)],
					x: (c + 0.5 + position.x) * dx,
					y: inset + (r + 0.5 + position.y) * dy - 20,
					size: Math.min(dx * 0.64, dy * 0.6, Math.max(1, dy - 90), 290),
				});
			}
		}
	}
	useLayoutEffect(() => {
		const el = stage.current;
		if (!el) {
			return;
		}
		resize({ w: el.clientWidth, h: el.clientHeight });
		const observer = new ResizeObserver(() => resize({ w: el.clientWidth, h: el.clientHeight }));
		observer.observe(el);
		const surface = canvas.current;
		if (!surface) {
			return;
		}
		let frame = 0;
		const paint = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => resize((s) => ({ ...s })));
		};
		field.current = createField(surface, paint);
		setFallback(!field.current);
		observer.observe(surface);
		const lost = () => setFallback(true);
		surface.addEventListener("webglcontextlost", lost);
		return () => {
			surface.removeEventListener("webglcontextlost", lost);
			observer.disconnect();
			cancelAnimationFrame(frame);
			field.current?.dispose();
		};
	}, []);
	useLayoutEffect(() => {
		if (w && h) {
			field.current?.resize(w, fieldHeight);
			if (stage.current && restoreScroll.current) {
				stage.current.scrollTo(0, restoreScroll.current);
				restoreScroll.current = 0;
			}
		}
	}, [w, h, fieldHeight]);
	useLayoutEffect(() => {
		if (!fallback && w) {
			field.current?.draw(arriving ? tiles.filter((t) => t.index !== current) : tiles, fieldHeight);
		}
	});
	useLayoutEffect(() => {
		if (!w || !arriving) {
			return;
		}
		const photo = stage.current?.querySelector<HTMLElement>(".arriving img");
		const anim = photo && movePhoto(photo, origin);
		if (!anim) {
			arrive(false);
			return;
		}
		anim.onfinish = anim.oncancel = () => arrive(false);
	}, [w, arriving, origin]);
	useEffect(() => {
		const el = stage.current;
		if (!el || filtered) {
			return;
		}
		function wheel(e: WheelEvent) {
			e.preventDefault();
			card.current?.removeAttribute("data-active");
			if (e.ctrlKey) {
				setZoom((z) => Math.max(65, Math.min(160, z - e.deltaY)));
			} else if (dx && dy) {
				move((p) => ({ x: p.x - e.deltaX / dx, y: p.y - e.deltaY / dy }));
			}
		}
		el.addEventListener("wheel", wheel, { passive: false });
		return () => el.removeEventListener("wheel", wheel);
	}, [dx, dy, filtered]);

	useEffect(() => {
		if (filtered) {
			return;
		}
		function keys(e: KeyboardEvent) {
			if (document.activeElement?.closest("[role=radiogroup],[role=dialog],[role=listbox]")) {
				return;
			}
			const x = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
			const y = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
			if (!x && !y) {
				return;
			}
			move((p) => ({ x: p.x - x, y: p.y - y }));
		}
		window.addEventListener("keydown", keys);
		return () => window.removeEventListener("keydown", keys);
	}, [filtered]);

	return (
		<>
			<main
				ref={stage}
				className="grid"
				data-filtered={filtered || undefined}
				onScroll={(event) => {
					hideCard();
					if (cameraRef.current) {
						cameraRef.current.scrollTop = event.currentTarget.scrollTop;
					}
				}}
				data-small={dx < 190}
				onPointerLeave={hideCard}
				onBlur={hideCard}
				onPointerDown={(e) => {
					if (!filtered && e.button === 0) {
						drag.current = { x: e.clientX, y: e.clientY, moved: false };
					}
				}}
				onPointerMove={(e) => {
					if (e.target === canvas.current) {
						hideCard();
					}
					const d = drag.current;
					if (!d) {
						return;
					}
					const x = e.clientX - d.x,
						y = e.clientY - d.y;
					if (!d.moved && Math.hypot(x, y) < 6) {
						return;
					}
					hideCard();
					d.moved = true;
					e.currentTarget.setPointerCapture(e.pointerId);
					move((p) => ({ x: p.x + x / dx, y: p.y + y / dy }));
					d.x = e.clientX;
					d.y = e.clientY;
				}}
				onPointerUp={() => (drag.current = null)}
				onPointerCancel={() => (drag.current = null)}
			>
				<div
					ref={card}
					aria-hidden
					className="hoverCard"
					style={{ width: dx - 16, height: dy - 16, margin: "var(--spacing-2)" }}
				/>
				<canvas style={{ height: fieldHeight }} ref={canvas} hidden={fallback} />
				{tiles.map(({ key, x, y, index: i, size }) => (
					<article
						onPointerMove={(e) => {
							if (!drag.current && e.pointerType === "mouse") {
								follow(e.currentTarget, e.clientX, e.clientY);
							}
						}}
						onFocus={(e) => {
							if (document.body.dataset.input === "keyboard") {
								follow(e.currentTarget);
							}
						}}
						key={key}
						style={{ left: x - dx / 2, top: y + 20 - dy / 2, width: dx, height: dy }}
					>
						<Button
							variant="plain"
							data-arm={i}
							className={arriving && i === current ? "model arriving" : "model"}
							onClick={(e) => open(i, e.currentTarget)}
							style={{ height: size, width: size }}
						>
							{(fallback || (arriving && i === current)) && <Photo i={i} />}
							<span style={{ width: dx - 12 }}>
								<strong>{data[i].model}</strong>
								{dx >= 190 && data[i].brand + " · "}
								{money(i)}
							</span>
						</Button>
						<div className="pin">
							<Button
								size="sm"
								iconOnly
								variant={items.includes(i) ? "primary" : "secondary"}
								aria-label={(items.includes(i) ? "Remove " : "Add ") + data[i].model}
								aria-pressed={items.includes(i)}
								onClick={() => toggle(i)}
							>
								{items.includes(i) ? (
									<CheckLine ssr size="action" />
								) : (
									<AddLine ssr size="action" />
								)}
							</Button>
						</div>
					</article>
				))}
			</main>
		</>
	);
}
