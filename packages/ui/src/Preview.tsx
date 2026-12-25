import { Popover } from "@base-ui/react/popover";
import { Button as Marker } from "@base-ui/react/button";
import { useLayoutEffect, useState, useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "./index";
import { PreviewControls } from "./controls";
import { inspectLayout, planRules, phoneRules } from "./layout";
import "./preview.css";

const minimum = 96;
function lastMatching(group: HTMLElement, max: number, test: () => boolean) {
	let low = minimum - 1,
		high = max + 1;
	while (high - low > 1) {
		const mid = Math.floor((low + high) / 2);
		group.style.width = mid + "px";
		if (test()) {
			low = mid;
		} else {
			high = mid;
		}
	}
	return low;
}
type Mark = { point: number; name: string; error: boolean };
type Hit = {
	message: string;
	amount: number;
	left: number;
	top: number;
	width: number;
	height: number;
};

function WidthBadge({ current, hits }: { current: number; hits: Array<Hit> }) {
	const style = { left: `min(${current}px, 100% - 40px)` };
	if (!hits.length) {
		return (
			<output className="preview-width" style={style}>
				{current} px
			</output>
		);
	}
	const overflow = hits.every((hit) => hit.message.endsWith(" outside preview"));
	const details = new Map<string, number>();
	for (const hit of hits) {
		const label = overflow ? hit.message.replace(/ outside preview$/, "") : hit.message;
		details.set(label, Math.max(hit.amount, details.get(label) ?? 0));
	}
	return (
		<Popover.Root>
			<Popover.Trigger
				openOnHover
				delay={140}
				closeDelay={120}
				className="preview-width"
				style={style}
				aria-label={current + " pixels, show layout issues"}
			>
				<span aria-hidden="true" className="preview-dot" />
				<span>{current} px</span>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner
					className="ui-positioner"
					side="top"
					sideOffset={8}
					collisionPadding={12}
				>
					<Popover.Popup className="preview-issues">
						<Popover.Title>
							{overflow ? "Overflow" : "Layout"} at {current} px
						</Popover.Title>
						{Array.from(details, ([message, amount]) => (
							<div key={message}>
								<span>{message}</span>
								<strong>{Math.ceil(amount * 100) / 100} px</strong>
							</div>
						))}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

function targets(group: HTMLElement) {
	const plans = Array.from(group.querySelectorAll('[data-slot="option-card"]'));
	if (plans.length) {
		return plans.map((el, index) => ({
			el,
			name: index === 0 ? "Team" : "Personal",
			rules: planRules,
		}));
	}
	return [{ el: group, name: "Preview", rules: { contain: "preview" } }];
}
function problems({ el, rules }: ReturnType<typeof targets>[number]) {
	const issues = inspectLayout(el, rules);
	const phone = el.querySelector("[data-leading]");
	if (phone) {
		issues.push(...inspectLayout(phone, phoneRules));
	}
	return issues;
}

export function Preview({ children, controls }: { children: ReactNode; controls?: ReactNode }) {
	const [active, setActive] = useState(false);
	const [width, setWidth] = useState<number>();
	const [mounted, setMounted] = useState(false);
	const [limit, setLimit] = useState(640);
	const [marks, setMarks] = useState<Array<Mark>>([]);
	const [hits, setHits] = useState<Array<Hit>>([]);
	const track = useRef<HTMLDivElement>(null);
	const content = useRef<HTMLDivElement>(null);
	const current = Math.min(width ?? limit, limit);
	useLayoutEffect(() => {
		const group = content.current;
		if (!active || !group) {
			return;
		}
		const origin = group.getBoundingClientRect();
		setHits(
			targets(group).flatMap((target) =>
				problems(target).map(({ box, message, amount }) => ({
					message: (target.name === "Preview" ? "" : target.name + " · ") + message,
					amount,
					left: box.left - origin.left,
					top: box.top - origin.top,
					width: box.width,
					height: box.height,
				})),
			),
		);
	}, [active, current, marks]);
	useLayoutEffect(() => {
		const rail = track.current,
			group = content.current;
		if (!active || !rail || !group) {
			return;
		}
		const measure = () => {
			const max = Math.floor(rail.clientWidth);
			if (max <= minimum) {
				return;
			}
			setLimit(max);
			const original = group.style.width;
			const points: Array<Mark> = [];
			try {
				for (const target of targets(group)) {
					const { el, name } = target;
					const wrap = lastMatching(group, max, () =>
						inspectLayout(el, { detectWrap: true }).some((issue) => issue.kind === "wrap"),
					);
					if (wrap >= minimum && wrap < max) {
						points.push({ point: wrap, name: name + " wraps", error: false });
					}
					const point = lastMatching(group, max, () => problems(target).length > 0);
					if (point >= minimum) {
						group.style.width = point + "px";
						const problem = problems(target)[0];
						if (problem) {
							points.push({
								point,
								name: name + " · " + problem.message.toLowerCase(),
								error: true,
							});
						}
					}
				}
			} finally {
				group.style.width = original;
			}
			setMarks(
				points.filter(
					(mark, i) =>
						points.findIndex(
							(other) => other.point === mark.point && other.error === mark.error,
						) === i,
				),
			);
		};
		const observer = new ResizeObserver(measure);
		observer.observe(rail);
		const changes = new MutationObserver(measure);
		changes.observe(group, {
			childList: true,
			characterData: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["class", "aria-expanded", "data-state"],
		});
		document.fonts.addEventListener("loadingdone", measure);
		group.addEventListener("transitionend", measure);
		group.addEventListener("load", measure, true);
		return () => {
			observer.disconnect();
			changes.disconnect();
			document.fonts.removeEventListener("loadingdone", measure);
			group.removeEventListener("transitionend", measure);
			group.removeEventListener("load", measure, true);
		};
	}, [active, children]);
	return (
		<div data-gallery-card data-measure="" data-resizing={active}>
			<div className="preview-toolbar">
				{controls ?? <PreviewControls />}
				<Button
					className="resize-action"
					size="sm"
					variant="tertiary"
					aria-pressed={active}
					onClick={() => {
						setMounted(true);
						setWidth(undefined);
						if (content.current) {
							setLimit(content.current.parentElement?.clientWidth ?? limit);
						}
						setActive(!active);
					}}
				>
					{active ? "Done" : "Resize"}
				</Button>
			</div>
			<div className="preview-stage">
				<div className="preview-disclosure" inert={!active} aria-hidden={!active}>
					<div>
						{mounted && (
							<div className="preview-track" ref={track}>
								{Array.from({ length: Math.floor((limit - 20) / 64) + 1 }, (_, i) => (
									<span key={i} style={{ left: i * 64 }}>
										{i * 64}
									</span>
								))}
								{marks.map(({ point, name, error }) => (
									<Marker
										key={name}
										data-error={error}
										className="preview-mark"
										style={{
											left: point,
											width: Math.min(
												20,
												...marks
													.filter((m) => m.point !== point)
													.map((m) => Math.abs(m.point - point)),
											),
										}}
										aria-label={name + " · " + point + " px"}
										title={name + " · " + point + " px"}
										onClick={() => setWidth(current === point && point < limit ? point + 1 : point)}
									/>
								))}
								<WidthBadge current={current} hits={active ? hits : []} />
								<input
									type="range"
									aria-label="Preview width"
									aria-valuetext={current + " pixels"}
									min={minimum}
									max={limit}
									value={current}
									onChange={(event) => setWidth(event.target.valueAsNumber)}
								/>
							</div>
						)}
					</div>
				</div>
				<div className="preview-frame">
					<div
						className="example-content"
						ref={content}
						style={{ width: active ? current : undefined }}
					>
						{children}
					</div>
					{active && (
						<>
							<div
								className="preview-guide"
								data-error={hits.length > 0}
								style={{ left: current }}
							/>
							{hits.map(({ message, amount, ...style }, i) => (
								<span key={i} aria-hidden="true" className="preview-hit" style={style} />
							))}
						</>
					)}
				</div>
			</div>
		</div>
	);
}
