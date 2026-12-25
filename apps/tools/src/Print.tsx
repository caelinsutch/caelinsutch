import type { tools } from "./catalog";
type Id = (typeof tools)[number]["id"];
const lines = Array.from({ length: 23 }, (_, index) => index);
const glyph = ["0011100", "0110110", "1100011", "1100011", "1111111", "1100011", "1100011"];
function motif(id: Id) {
	switch (id) {
		case "texture":
			return lines.map((i) => (
				<path
					key={i}
					className={i < 7 ? "accent" : ""}
					d={`M-94 ${i * 3 - 56} C-22 ${i * 3 + 32} 22 ${i * 3 - 98} 94 ${i * 3 - 10}`}
					fill="none"
					stroke="currentColor"
					strokeWidth="2.5"
				/>
			));
		case "glyph":
			return glyph.map((row, y) =>
				Array.from(row, (bit, x) =>
					bit === "1" ? (
						<rect
							key={x}
							x={x * 15 - 52}
							y={y * 15 - 52}
							width="14"
							height="14"
							className={y === 4 ? "accent" : ""}
						/>
					) : (
						<circle key={x} cx={x * 15 - 45} cy={y * 15 - 45} r="1.3" />
					),
				),
			);
		case "pocket":
			return (
				<>
					<path d="M-51 -51H51V28L0 55L-51 28Z" />
					<path className="accent" d="M-51 -51 0 -25 51 -51V28L0 55L-51 28Z" />
					<path className="paper" d="M-5 -4H5V9H18V19H5V32H-5V19H-18V9H-5Z" />
				</>
			);
		case "x-video":
			return [-38, 0, 38].map((x) => (
				<path
					key={x}
					className={x === 38 ? "accent" : ""}
					d="M-34 -49 37 0 -34 49Z"
					transform={`translate(${x} 0)`}
					stroke="var(--background-tertiary)"
					strokeWidth="4"
				/>
			));
		case "agency-seals":
			return (
				<>
					{lines.map((i) => (
						<rect
							key={i}
							width="8"
							height="24"
							x="-4"
							y="-60"
							transform={`rotate(${(i * 360) / lines.length})`}
						/>
					))}
					<path
						className="accent"
						d="M0 -30 7 -9 29 -9 11 4 18 26 0 12 -18 26 -11 4 -29 -9 -7 -9Z"
					/>
				</>
			);
		case "d1-ferry":
			return [-1, 1].map((side) => (
				<g key={side} className={side === 1 ? "accent" : ""}>
					{[-31, -10, 11, 32].map((y) => (
						<ellipse
							key={y}
							cx={side * 38}
							cy={y}
							rx="36"
							ry="16"
							stroke="var(--background-tertiary)"
							strokeWidth="3"
						/>
					))}
				</g>
			));
		case "local-mac-mcp":
			return (
				<>
					<rect x="-70" y="-47" width="140" height="94" rx="9" />
					<path
						className="paper"
						fill="none"
						stroke="currentColor"
						strokeWidth="10"
						d="M-39 -20 -18 0 -39 20"
					/>
					<path className="accent" d="M-5 14H36V24H-5Z" />
				</>
			);
		case "md-to-pdf":
			return (
				<>
					<path d="M-43 -55H12L43 -24V55H-43Z" />
					<path className="accent" d="M12 -55V-24H43Z" />
					<path
						className="paper"
						stroke="currentColor"
						strokeWidth="7"
						d="M-23 -4H23M-23 11H23M-23 26H7"
					/>
				</>
			);
	}
}
export function Print({ id }: { id: Id }) {
	return (
		<svg
			data-artwork="illustration"
			className="print"
			viewBox="-120 -80 240 160"
			aria-hidden="true"
			fill="currentColor"
		>
			<g>{motif(id)}</g>
		</svg>
	);
}
