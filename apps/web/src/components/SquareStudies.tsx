import { Button } from "@caelinsutch/ui";

// The first drawing matches the site mark. Each study uses the same 48-unit square.
const studies = [
	["Square", "M21 3H8a5 5 0 0 0-5 5v32a5 5 0 0 0 5 5h13V33h-6V15h6ZM24 3h21v12H24zm0 30h21v12H24z"],
	["Stepped", "M3 3h42v12H17v18h28v12H3ZM20 18h15v4H20zm0 8h15v4H20z"],
	["Gate", "M3 3h16v42H3zM22 3h23v16H34v-5H22zm0 31h12v-5h11v16H22z"],
	["Stripes", "M3 3h42v6H9v30h36v6H3Zm9 9h33v6H18v12h27v6H12Z"],
	["Corner", "M3 15 15 3h30v12H17v18h28v12H15L3 33Zm17 3h11l-6 6 6 6H20Z"],
	["Notch", "M3 3h42v12H15v18h30v12H3ZM18 18h27L32 30H18Z"],
	["Eclipse", "M44 15A22 22 0 1 0 44 33H24A9 9 0 1 1 24 15ZM36 18a6 6 0 1 0 0 12 6 6 0 0 0 0-12"],
	[
		"Echo",
		"M40 8a22.63 22.63 0 1 0 0 32l-5-5a15.56 15.56 0 1 1 0-22ZM33 15a12.73 12.73 0 1 0 0 18l-5-5a5.66 5.66 0 1 1 0-8Z",
	],
	[
		"Splice",
		"M2 22A22 20 0 0 1 24 2h21v12H24a8 8 0 0 0-8 8ZM2 26a22 20 0 0 0 22 20h21V34H24a8 8 0 0 1-8-8Z",
	],
	[
		"Iris",
		"M3 3h8a11 11 0 0 1 11 11v8h-8A11 11 0 0 1 3 11ZM45 3v8a11 11 0 0 1-11 11h-8v-8A11 11 0 0 1 37 3ZM45 45h-8a11 11 0 0 1-11-11v-8h8a11 11 0 0 1 11 11ZM3 45v-8a11 11 0 0 1 11-11h8v8A11 11 0 0 1 11 45Z",
	],
	["Fold", "M2 14 22 2v12L2 26ZM2 30l20-12v28L2 34ZM26 2l20 12v4L26 30ZM26 34l20-12v12L26 46Z"],
	[
		"Tide",
		"M3 24Q3 3 24 3h7L10 24ZM16 24 37 3h8L24 24ZM3 45l21-21h8L11 45ZM17 45l21-21h7q0 21-21 21Z",
	],
] as const;
export function SquareStudies() {
	return (
		<div className="studies">
			<div className="study-board">
				{studies.map(([name, path], i) => (
					<svg key={name} data-active={i === 0} viewBox="0 0 48 48" aria-hidden="true">
						<path d={path} />
					</svg>
				))}
			</div>
			<div className="study-picker" role="group" aria-label="Geometric logo studies">
				{studies.map(([name, path], i) => (
					<Button
						key={name}
						variant="tertiary"
						title={name}
						aria-label={name}
						aria-pressed={i === 0}
						style={{ background: "transparent", padding: 0, height: 44, width: 44, minWidth: 0 }}
					>
						<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
							<path d={path} />
						</svg>
					</Button>
				))}
			</div>
		</div>
	);
}
