import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import "./grid.css";
import { clsx } from "clsx";
export function Grid({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
	return (
		<div className="ui-grid-container">
			<div {...props} className={clsx("ui-grid", className)} />
		</div>
	);
}
type Span = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export function GridItem({
	span,
	compactSpan = 4,
	children,
}: {
	span: Span;
	compactSpan?: 1 | 2 | 3 | 4;
	children: ReactNode;
}) {
	const style: CSSProperties & { "--span": number; "--compact-span": number } = {
		"--span": span,
		"--compact-span": compactSpan,
	};
	return <div style={style}>{children}</div>;
}
export function GridOverlay({ hidden = false }: { hidden?: boolean }) {
	return (
		<div className="ui-grid ui-grid-overlay" aria-hidden="true" hidden={hidden}>
			{Array.from({ length: 12 }, (_, i) => (
				<span key={i} />
			))}
		</div>
	);
}
