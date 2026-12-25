import { useState } from "react";
import { ComboboxSelect, CurrencyInput, NumberStepper } from "./fields";
import { Specimen, Specimens } from "./gallery";
import { ForcedFocus } from "./forced-focus";
const flavors = ["Apple", "Banana", "Cherry", "Mango", "Orange", "Pear", "Vanilla"];
type Kind = "flavor" | "quantity" | "amount";
function Example({ kind, state }: { kind: Kind; state: string }) {
	const empty = state === "Empty" || state === "Error";
	const [invalid, setInvalid] = useState(state === "Error");
	const disabled = state === "Disabled";
	const change = (value: number | string | null) => setInvalid(value === null);
	const props = { disabled, onChange: change };
	return (
		<div className="w-80">
			{kind === "flavor" ? (
				<ComboboxSelect
					{...props}
					label="Flavor"
					options={flavors}
					defaultValue={empty || state === "Playground" ? null : "Vanilla"}
					error={invalid ? "Select a flavor" : undefined}
				/>
			) : kind === "amount" ? (
				<CurrencyInput
					{...props}
					label="Amount"
					min={0}
					defaultValue={empty ? null : 25}
					error={invalid ? "Enter a valid dollar amount" : undefined}
				/>
			) : (
				<NumberStepper
					{...props}
					label="Quantity"
					min={1}
					max={10}
					defaultValue={empty ? null : 3}
					error={invalid ? "Enter a whole number between 1 and 10" : undefined}
				/>
			)}
		</div>
	);
}
function Examples({ kind }: { kind: Kind }) {
	return (
		<Specimens playground={<Example kind={kind} state="Playground" />}>
			{["Empty", "Filled", "Focus", "Error", "Disabled"].map((state) => (
				<Specimen label={state} key={state}>
					{state === "Focus" ? (
						<ForcedFocus>
							<Example kind={kind} state={state} />
						</ForcedFocus>
					) : (
						<Example kind={kind} state={state} />
					)}
				</Specimen>
			))}
		</Specimens>
	);
}
export function ComboboxEntry() {
	return <Examples kind="flavor" />;
}
export function StepperEntry() {
	return <Examples kind="quantity" />;
}
export function CurrencyEntry() {
	return <Examples kind="amount" />;
}
