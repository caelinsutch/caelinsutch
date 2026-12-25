import { Button } from "@caelinsutch/ui";

// Each study uses the same 48-unit square.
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
	[
		"Marquee",
		"M23 2A22 22 0 0 0 23 46ZM26 2H44V8H26ZM26 11H40V15H26ZM26 18H36V20H26ZM26 40H44V46H26ZM26 33H40V37H26ZM26 28H36V30H26Z",
	],
	[
		"Beacon",
		"M21 46V6L24 1 27 6V46ZM12 40V13L18 9V44ZM3 32V20L9 16V37ZM30 44V9L36 13V40ZM39 37V16L45 20V32Z",
	],
	[
		"Zephyr",
		"M24 7 30 18 24 41 18 18ZM1 10 15 14 16 19 3 16ZM5 20 17 23 18 28 8 25ZM10 29 19 32 20 37 13 34ZM47 10 33 14 32 19 45 16ZM43 20 31 23 30 28 40 25ZM38 29 29 32 28 37 35 34Z",
	],
	[
		"Arcade",
		"M43 3H23A21 21 0 0 0 23 45H43V40H23A16 16 0 0 1 23 8H43ZM38 11H23A13 13 0 0 0 23 37H38V32H23A8 8 0 0 1 23 16H38ZM24 18 28 24 24 30 20 24Z",
	],
	[
		"Solstice",
		"M20 3H28L25 26H23ZM9 8 16 5 21 26 19 27ZM2 19 6 12 17 28 15 30ZM1 24 13 32H3ZM32 5 39 8 29 27 27 26ZM42 12 46 19 33 30 31 28ZM47 24 45 32H35ZM6 35H42V39H6ZM13 42H35V46H13Z",
	],
	[
		"Cameo",
		"M24 1 44 12V19L24 8 10 16V32L24 40 44 29V36L24 47 4 36V12ZM24 12 39 20H29L24 17 19 20V28L24 31 29 28H39L24 36 14 30V18Z",
	],
] as const;
export function SquareStudies() {
	return (
		<div className="studies" hidden>
			<div className="study-board">
				{studies.map(([name, path]) => (
					<canvas
						key={name}
						data-path={path}
						data-active={name === "Solstice"}
						width="384"
						height="384"
						aria-hidden="true"
					/>
				))}
			</div>
			<div className="study-picker" role="group" aria-label="Geometric logo studies">
				{studies.map(([name, path]) => (
					<Button
						key={name}
						variant="tertiary"
						iconOnly
						title={name}
						aria-label={name}
						aria-pressed={name === "Solstice"}
						size="md"
						style={{ background: "transparent" }}
					>
						<svg data-artwork="logo" width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
							<path d={path} />
						</svg>
					</Button>
				))}
			</div>
		</div>
	);
}
