import { ResponsiveDialog, TextField, Button } from "@caelinsutch/ui";
import { useState } from "react";
import data from "./data.json";
import { ArrowDown, ArrowUp, Sliders } from "@caelinsutch/ui/icons";

const uses = ["All", "Hobby", "Education", "Research", "Automation"];
const sorts = ["Featured", "Price ↑", "Price ↓", "Reach ↓", "Payload ↓"];
const builds = ["Ready-made", "Kit", "3D printable"];
const brands = [...new Set(data.map((d) => d.brand))].sort();
const presets = [
	["Under $250", "", "249.99"],
	["Under $500", "", "499.99"],
	["Under $1k", "", "999.99"],
	["$1k–3k", "1000", "2999.99"],
	["$3k–6k", "3000", "5999.99"],
	["$6k+", "6000", ""],
];
const defaults = {
	category: "All",
	sort: "Featured",
	min: "",
	max: "",
	brand: "",
	build: "",
	reach: "",
	payload: "",
	axes: "",
	q: "",
};
export type Filters = typeof defaults;
const keys = Object.keys(defaults).filter((key): key is keyof Filters => key in defaults);
export function readFilters(params: URLSearchParams) {
	const values = { ...defaults };
	for (const k of keys) {
		values[k] = params.get(k) ?? defaults[k];
	}
	if (!uses.includes(values.category)) {
		values.category = "All";
	}
	if (!sorts.includes(values.sort)) {
		values.sort = "Featured";
	}
	if (values.build === "3D printed") {
		values.build = "3D printable";
	}
	return values;
}
export function writeFilters(params: URLSearchParams, values: Filters) {
	for (const k of keys) {
		if (values[k] === defaults[k]) {
			params.delete(k);
		} else {
			params.set(k, values[k]);
		}
	}
}
export function matches(f: Filters) {
	return data
		.map((_, i) => i)
		.filter((i) => {
			const a = data[i];
			return (
				(f.category === "All" || a.uses.includes(f.category)) &&
				(!f.build ||
					(f.build === "Kit" ? a.kit : f.build === "3D printable" ? !!a.files : !a.kit)) &&
				(!f.brand || a.brand === f.brand) &&
				(!f.axes || a.axes === Number(f.axes)) &&
				(!f.reach || (a.reach ?? 0) >= Number(f.reach)) &&
				(!f.payload || (a.payload ?? 0) >= Number(f.payload)) &&
				a.price >= Number(f.min) &&
				(!f.max || a.price <= Number(f.max)) &&
				(a.brand + " " + a.model).toLowerCase().includes(f.q.trim().toLowerCase())
			);
		})
		.sort((i, j) => {
			const a = data[i],
				b = data[j];
			switch (f.sort) {
				case "Price ↑":
					return a.price - b.price;
				case "Price ↓":
					return b.price - a.price;
				case "Payload ↓":
					return (b.payload ?? 0) - (a.payload ?? 0);
				case "Reach ↓":
					return (b.reach ?? 0) - (a.reach ?? 0);
				default:
					return i - j;
			}
		});
}
export function FilterPanel({ value, apply }: { value: Filters; apply: (f: Filters) => void }) {
	const [open, setOpen] = useState(false);
	const [draft, set] = useState(value);
	const count = matches(draft).length;
	const active =
		keys.filter((k) => k !== "sort" && k !== "max" && value[k] !== defaults[k]).length +
		Number(!!value.max && !value.min);
	function pills(key: keyof Filters, options: Array<string>, unit = "") {
		return (
			<div className="chips" role="group" aria-label={key}>
				{options.map((v) => (
					<Button
						size="sm"
						variant={draft[key] === v ? "primary" : "secondary"}
						key={v}
						aria-label={
							key === "sort" ? v.replace("↑", "ascending").replace("↓", "descending") : undefined
						}
						aria-pressed={draft[key] === v}
						onClick={() => set({ ...draft, [key]: draft[key] === v ? defaults[key] : v })}
					>
						{v.endsWith("↑") ? (
							<>
								{v.slice(0, -2)}
								<ArrowUp size="inline" ssr />
							</>
						) : v.endsWith("↓") ? (
							<>
								{v.slice(0, -2)}
								<ArrowDown size="inline" ssr />
							</>
						) : (
							v
						)}
						{unit}
					</Button>
				))}
			</div>
		);
	}
	return (
		<>
			<Button
				variant={active ? "primary" : "tertiary"}
				iconOnly
				size="md"
				title="Filters"
				aria-label={"Filters" + (active ? " (" + active + ")" : "")}
				onClick={() => {
					set(value);
					setOpen(true);
				}}
			>
				<Sliders ssr size="action" />
			</Button>
			<ResponsiveDialog title="Filters" className="drawer" open={open} onOpenChange={setOpen}>
				<div className="facets">
					<TextField
						type="search"
						label="Search arms and brands"
						aria-label="Search arms and brands"
						value={draft.q}
						onChange={(e) => set({ ...draft, q: e.target.value })}
					/>
					<h3>Use</h3>
					{pills("category", uses)}
					<h3>Build</h3>
					{pills("build", builds)}
					<h3>Price in USD</h3>
					<div className="limits">
						{(["min", "max"] as const).map((k) => (
							<TextField
								type="number"
								min="0"
								step="0.01"
								key={k}
								aria-label={k === "min" ? "Minimum price" : "Maximum price"}
								label={k === "min" ? "Minimum" : "Maximum"}
								value={draft[k]}
								onChange={(e) => set({ ...draft, [k]: e.target.value })}
							/>
						))}
					</div>
					<div className="chips" role="group" aria-label="Price presets">
						{presets.map(([label, min, max]) => {
							const selected = draft.min === min && draft.max === max;
							return (
								<Button
									size="sm"
									variant={selected ? "primary" : "secondary"}
									key={label}
									aria-pressed={selected}
									onClick={() =>
										set({ ...draft, min: selected ? "" : min, max: selected ? "" : max })
									}
								>
									{label}
								</Button>
							);
						})}
					</div>
					<h3>Sort by</h3>
					{pills("sort", sorts)}
					<h3>Brand</h3>
					{pills("brand", brands)}
					<h3>Minimum reach</h3>
					{pills("reach", ["300", "450", "600", "800"], " mm")}
					<h3>Minimum payload</h3>
					{pills("payload", ["0.1", "0.25", "0.5", "1", "3", "5"], " kg")}
					<h3>Axes</h3>
					{pills("axes", ["3", "4", "5", "6", "7"])}
				</div>
				<div className="bar">
					<Button size="compact" variant="tertiary" onClick={() => set(defaults)}>
						Clear all
					</Button>
					<Button
						disabled={!count}
						size="compact"
						onClick={() => {
							apply(draft);
							setOpen(false);
						}}
					>
						Show {count} {count === 1 ? "arm" : "arms"}
					</Button>
				</div>
			</ResponsiveDialog>
		</>
	);
}
