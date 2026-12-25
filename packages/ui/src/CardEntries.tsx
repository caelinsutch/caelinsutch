import { useState } from "react";
import { Card, OptionCard, OptionGroup } from "./Cards";
import { Calendar } from "./Calendar";
import { Grid, GridItem } from "./Grid";
import { Badge, Select, Checkbox } from "./index";

export function CalendarEntry() {
	const [day, setDay] = useState(() => new Date());
	return (
		<div data-measure="" className="playground">
			<Calendar value={day} onChange={setDay} />
		</div>
	);
}
const plans = [
	{
		label: "Team plan",
		description: "Shared projects and unlimited team members.",
		detail: "$130",
	},
	{ label: "Personal plan", description: "Private projects for one person.", detail: "$30" },
];
export function OptionEntry() {
	const [selected, setSelected] = useState(["Product news"]);
	return (
		<>
			<section className="palette">
				<h2>Single choice</h2>
				<OptionGroup defaultValue="Team plan" aria-label="Single choice">
					{plans.map((plan) => (
						<OptionCard key={plan.label} value={plan.label} {...plan} />
					))}
				</OptionGroup>
			</section>
			<section className="palette">
				<h2>Multiple choices</h2>
				{["Product news", "Weekly summaries", "Event invitations"].map((name) => (
					<OptionCard
						key={name}
						label={name}
						multiple
						checked={selected.includes(name)}
						onChange={(on) =>
							setSelected(on ? [...selected, name] : selected.filter((n) => n !== name))
						}
					/>
				))}
			</section>
			<section className="palette">
				<h2>Disabled</h2>
				<OptionGroup defaultValue="Team plan" disabled aria-label="Disabled">
					{plans.map((plan) => (
						<OptionCard key={plan.label} value={plan.label} {...plan} />
					))}
				</OptionGroup>
			</section>
		</>
	);
}
const columns = ["1", "2", "3"].map((value) => ({ value, label: value }));
export function CardEntry() {
	const [count, setCount] = useState("2");
	const [options, setOptions] = useState({
		Compact: false,
		Media: true,
		Badge: false,
		Video: false,
	});
	return (
		<>
			<div className="options">
				Columns
				<Select
					size="compact"
					aria-label="Columns"
					value={count}
					options={columns}
					onChange={setCount}
				/>
				{Object.entries(options).map(([label, checked]) => (
					<Checkbox
						key={label}
						label={label}
						checked={checked}
						onChange={(on) => setOptions({ ...options, [label]: on })}
					/>
				))}
			</div>
			<Grid>
				{["river", "rapids", "rapids", "river"].map((name, i) => {
					const source = "/" + name + ".webp";
					return (
						<GridItem key={i} span={count === "1" ? 12 : count === "2" ? 6 : 4}>
							<Card
								media={
									options.Video ? (
										<video
											src="/field-notes.mp4"
											controls
											preload="none"
											poster={source}
											aria-label="Field Notes, a silent film"
										/>
									) : options.Media ? (
										<img src={source} alt="River landscape" />
									) : null
								}
							>
								{options.Badge && <Badge>New</Badge>}
								<h2>Card title</h2>
								{!options.Compact && (
									<p>
										Supporting text wraps to a second line to show how body copy sits under the
										title.
									</p>
								)}
							</Card>
						</GridItem>
					);
				})}
			</Grid>
		</>
	);
}
