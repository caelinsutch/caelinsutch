import { Button } from "@caelinsutch/ui";

// The first drawing matches the site mark. Each study uses the same 48-unit square.
const studies = [
	["Square", "M21 3H8a5 5 0 0 0-5 5v32a5 5 0 0 0 5 5h13V33h-6V15h6ZM24 3h21v12H24zm0 30h21v12H24z"],
	["Stepped", "M3 3h42v12H17v18h28v12H3ZM20 18h15v4H20zm0 8h15v4H20z"],
	["Gate", "M3 3h16v42H3zM22 3h23v16H34v-5H22zm0 31h12v-5h11v16H22z"],
	["Stripes", "M3 3h42v6H9v30h36v6H3Zm9 9h33v6H18v12h27v6H12Z"],
	["Corner", "M3 15 15 3h30v12H17v18h28v12H15L3 33Zm17 3h11l-6 6 6 6H20Z"],
	["Notch", "M3 3h42v12H15v18h30v12H3ZM18 18h27L32 30H18Z"],
] as const;
export function SquareStudies() {
	return (
		<div className="studies">
			<div className="study-board">
				{studies.map(([name, path], i) => (
					<svg key={name} data-study={i} viewBox="0 0 48 48" aria-hidden="true">
						<path d={path} />
					</svg>
				))}
			</div>
			<div className="study-picker" role="group" aria-label="Square C variations">
				{studies.map(([name, path], i) => (
					<Button
						key={name}
						variant="tertiary"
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
