import { movePhoto } from "./transition";
import type { Origin } from "./transition";
import { Button } from "@caelinsutch/ui";
import { AddLine, CheckLine } from "@caelinsutch/ui/icons";
import { useLayoutEffect, useRef, useEffect, useCallback } from "react";
import data from "./data.json";
import { measurements, ModelTitle, Photo } from "./parts";

type Props = {
	origin: Origin;
	indices: Array<number>;
	i: number;
	change: (i: number) => void;
	selected: boolean;
	toggle: (i: number) => void;
};
export default function Stack({ origin, indices, i, change, selected, toggle }: Props) {
	const stage = useRef<HTMLElement>(null);
	const image = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		if (image.current) {
			movePhoto(image.current, origin);
		}
	}, [origin]);
	const active = indices.indexOf(i);
	const count = indices.length;
	const touch = useRef<number | null>(null);
	const wheel = useRef({ step: -Infinity, last: 0, amount: 0, delta: 0 });
	const advance = useCallback(
		(step: number) => {
			if (count > 1) {
				change(indices[(active + step + count) % count]);
			}
		},
		[active, indices, count, change],
	);
	useEffect(() => {
		const el = stage.current;
		if (!el) {
			return;
		}
		function rotate(e: WheelEvent) {
			if (e.ctrlKey || !e.deltaY) {
				return;
			}
			e.preventDefault();
			const s = wheel.current;
			const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
			// Treat the decaying tail of a trackpad flick as part of its last step.
			const gap = e.timeStamp - s.last;
			const reversed = Math.sign(delta) !== Math.sign(s.delta);
			if (gap > 150 || reversed) {
				s.amount = 0;
			}
			const tail = !reversed && gap < 100 && Math.abs(delta) < Math.abs(s.delta);
			s.delta = delta;
			s.last = e.timeStamp;
			if (tail || (!reversed && gap < 65 && e.timeStamp - s.step < 115)) {
				return;
			}
			s.amount += delta;
			if (Math.abs(s.amount) >= 40) {
				s.amount = 0;
				s.step = e.timeStamp;
				advance(Math.sign(delta));
			}
		}
		function keys(e: KeyboardEvent) {
			if (
				e.metaKey ||
				e.ctrlKey ||
				e.altKey ||
				document.querySelector("[role=dialog][data-open], .tray.expanded") ||
				document.activeElement?.closest("[role=radiogroup]")
			) {
				return;
			}
			if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
				e.preventDefault();
				advance(e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1);
			}
		}
		el.addEventListener("wheel", rotate, { passive: false });
		window.addEventListener("keydown", keys);
		return () => {
			el.removeEventListener("wheel", rotate);
			window.removeEventListener("keydown", keys);
		};
	}, [advance]);
	return (
		<main
			className="stack"
			ref={stage}
			onTouchStart={(e) => {
				touch.current = e.touches.length === 1 ? e.touches[0].clientY : null;
			}}
			onTouchMove={(e) => {
				if (touch.current === null || e.touches.length !== 1) {
					return;
				}
				const y = e.touches[0].clientY;
				const delta = touch.current - y;
				if (Math.abs(delta) > 42) {
					touch.current = y;
					advance(Math.sign(delta));
				}
			}}
			onTouchEnd={() => {
				touch.current = null;
			}}
		>
			<div className="reel" role="group" aria-label="Browse robot arms">
				{indices.map((id, index) => {
					const distance = index - active;
					const offset =
						count > 7
							? ((distance + count + Math.floor(count / 2)) % count) - Math.floor(count / 2)
							: distance;
					const n = Math.abs(offset);
					return (
						<Button
							variant="plain"
							key={id}
							className="title"
							aria-current={i === id}
							tabIndex={i === id ? 0 : -1}
							style={{
								transform:
									"translateY(" +
									offset * 100 +
									"%) rotateX(" +
									-offset * 8 +
									"deg) scale(" +
									(1 - Math.min(n, 4) * 0.045) +
									")",
								transition: count > 7 && n >= Math.floor(count / 2) - 1 ? "none" : undefined,
								opacity: [1, 0.48, 0.33, 0.2, 0.1, 0][Math.min(n, 5)],
							}}
							onClick={() => change(id)}
						>
							{data[id].model}
						</Button>
					);
				})}
			</div>
			<div className="detail" style={{ viewTransitionName: "robot-" + i }}>
				<div className="product" ref={image}>
					{indices.map((id, index) => {
						const d = index - active;
						const offset =
							count > 2 ? ((d + count + Math.floor(count / 2)) % count) - Math.floor(count / 2) : d;
						if (Math.abs(offset) > 2) {
							return null;
						}
						return (
							<div
								key={id}
								aria-hidden
								style={{
									opacity: id === i ? 1 : 0,
									transform:
										"translateY(" +
										Math.sign(offset) * 9 +
										"%) scale(" +
										(id === i ? 1 : 0.96) +
										")",
								}}
							>
								<Photo i={id} />
							</div>
						);
					})}
				</div>
				<div className="detailHead">
					<div key={i} aria-live="polite" className="changed">
						<ModelTitle i={i} />
					</div>
					<Button
						variant={selected ? "secondary" : "primary"}
						size="compact"
						iconOnly
						title={selected ? "Remove from comparison" : "Add to comparison"}
						aria-label={
							selected
								? "Remove " + data[i].model + " from comparison"
								: "Add " + data[i].model + " to comparison"
						}
						aria-pressed={selected}
						onClick={() => toggle(i)}
					>
						<span className="inline">
							{selected ? <CheckLine ssr size="action" /> : <AddLine ssr size="action" />}
						</span>
					</Button>
				</div>
				<dl>
					{measurements(i).map(([label, value]) => (
						<div key={label}>
							<dt>{label}</dt>
							<dd>
								<span className="changed" key={i}>
									{value}
								</span>
							</dd>
						</div>
					))}
				</dl>
			</div>
		</main>
	);
}
