import data from "./data.json";
export function imagePath(id: string, small = false) {
	return "/arms/studio/" + (small ? "small/" : "") + id + ".webp";
}
export function money(i: number) {
	return data[i].price.toLocaleString("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: Number.isInteger(data[i].price) ? 0 : 2,
	});
}
function Photo({ i, small = false }: { i: number; small?: boolean }) {
	return <img draggable={false} alt="" src={imagePath(data[i].id, small)} />;
}

export { Photo };

import { ArrowUpRight } from "@caelinsutch/ui/icons";
export function ModelTitle({ i }: { i: number }) {
	const arm = data[i];

	return (
		<div className="identity">
			<a href={arm.files ?? arm.url} target="_blank" rel="noreferrer">
				{arm.brand}
				{arm.files && <span className="files"> · {arm.fileLabel ?? "Files"}</span>}
				<ArrowUpRight ssr size="inline" />
			</a>
			<h2>{arm.model}</h2>
		</div>
	);
}
const rated = (value: number | null, unit: string) =>
	value === null ? "Not listed" : value + " " + unit;
export function measurements(i: number): Array<[string, React.ReactNode]> {
	const a = data[i];
	return [
		[
			"Price",
			<a key={i} href={a.buy} target="_blank" rel="noreferrer">
				{money(i)}
				<ArrowUpRight ssr size="inline" />
			</a>,
		],
		["Build", a.build],
		[
			"Payload",
			(a.payload !== null && a.payload < 1
				? Math.round(a.payload * 1000) + " g"
				: rated(a.payload, "kg")) + (a.loadAt ? " at " + a.loadAt : ""),
		],
		["Reach", rated(a.reach, "mm")],
		["Axes", a.gripper ? a.axes + " + gripper" : a.axes],
		["Repeatability", (a.qualifier ?? "") + rated(a.repeatability, "mm")],
	];
}
