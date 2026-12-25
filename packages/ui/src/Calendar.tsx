import { useId, useRef, useState } from "react";
import { Button } from "./index";
import { ChevronLeft, ChevronRight } from "./streamline";
import "./calendar.css";

function shiftMonth(date: Date, offset: number) {
	const month = date.getMonth() + offset;
	const last = new Date(date.getFullYear(), month + 1, 0);
	return new Date(date.getFullYear(), month, Math.min(date.getDate(), last.getDate()));
}

/** A single local calendar day. Arrow keys move focus without changing selection. */
export function Calendar({
	value,
	onChange,
	locale = "en-US",
}: {
	value: Date;
	onChange: (day: Date) => void;
	locale?: string;
}) {
	const [cursor, setCursor] = useState(value);
	const heading = useId();
	const focusTarget = useRef<HTMLButtonElement>(null);
	const year = cursor.getFullYear(),
		month = cursor.getMonth();
	const start = new Date(year, month, 1).getDay();
	const count = new Date(year, month + 1, 0).getDate();
	function move(key: string) {
		const delta: Record<string, number> = {
			ArrowLeft: -1,
			ArrowRight: 1,
			ArrowUp: -7,
			ArrowDown: 7,
			Home: -cursor.getDay(),
			End: 6 - cursor.getDay(),
		};
		if (key === "PageUp" || key === "PageDown") {
			setCursor(shiftMonth(cursor, key === "PageUp" ? -1 : 1));
		} else if (Object.hasOwn(delta, key)) {
			setCursor(new Date(year, month, cursor.getDate() + delta[key]));
		} else {
			return false;
		}
		requestAnimationFrame(() => focusTarget.current?.focus());
		return true;
	}
	return (
		<div data-slot="calendar" role="group" aria-labelledby={heading}>
			<div className="ui-month">
				<Button
					iconOnly
					variant="tertiary"
					size="compact"
					aria-label="Previous month"
					onClick={() => setCursor(shiftMonth(cursor, -1))}
				>
					<ChevronLeft ssr size={16} />
				</Button>
				<strong id={heading} aria-live="polite">
					{cursor.toLocaleDateString(locale, { month: "long", year: "numeric" })}
				</strong>
				<Button
					iconOnly
					variant="tertiary"
					size="compact"
					aria-label="Next month"
					onClick={() => setCursor(shiftMonth(cursor, 1))}
				>
					<ChevronRight ssr size={16} />
				</Button>
			</div>
			<div className="ui-days">
				{Array.from({ length: 7 }, (_, i) => (
					<span key={i} aria-hidden>
						{new Date(2023, 0, i + 1).toLocaleDateString(locale, { weekday: "narrow" })}
					</span>
				))}
				{Array.from({ length: count }, (_, i) => {
					const day = new Date(year, month, i + 1);
					const active = cursor.getDate() === i + 1;
					const selected = value.toDateString() === day.toDateString();
					return (
						<Button
							key={i}
							size="sm"
							iconOnly
							ref={active ? focusTarget : undefined}
							tabIndex={active ? 0 : -1}
							variant={selected ? "primary" : "tertiary"}
							aria-pressed={selected}
							aria-label={day.toLocaleDateString(locale, { dateStyle: "full" })}
							style={{
								gridColumnStart: i === 0 ? start + 1 : undefined,
								width: "min(100%,var(--button-sm))",
								height: "auto",
								aspectRatio: 1,
								padding: 0,
								boxShadow: "none",
							}}
							onKeyDown={(e) => {
								if (move(e.key)) {
									e.preventDefault();
								}
							}}
							onClick={() => {
								setCursor(day);
								onChange(day);
							}}
						>
							{i + 1}
						</Button>
					);
				})}
			</div>
		</div>
	);
}
