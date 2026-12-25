import { useId } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { NumberField } from "@base-ui/react/number-field";
import { FieldMessage } from "./index";
import { Check, ChevronDown, Minus, Plus } from "./streamline";
import "./fields.css";

interface FieldProps {
	label: string;
	name?: string;
	disabled?: boolean;
	error?: string;
	required?: boolean;
}
interface ComboboxSelectProps extends FieldProps {
	options: ReadonlyArray<string>;
	value?: string | null;
	defaultValue?: string | null;
	onChange?: (value: string | null) => void;
}
export function ComboboxSelect({
	label,
	name,
	disabled,
	error,
	required,
	options,
	value,
	defaultValue,
	onChange,
}: ComboboxSelectProps) {
	const id = useId();
	return (
		<div data-slot="field">
			<Combobox.Root
				items={options}
				value={value}
				defaultValue={defaultValue ?? undefined}
				onValueChange={onChange}
				name={name}
				disabled={disabled}
				required={required}
				autoHighlight
			>
				<Combobox.InputGroup className="ui-field">
					<Combobox.Input
						placeholder={label}
						aria-label={label}
						aria-invalid={!!error}
						aria-describedby={error ? id : undefined}
					/>
					<Combobox.Trigger aria-label={"Show " + label.toLowerCase() + " options"}>
						<ChevronDown ssr size={16} />
					</Combobox.Trigger>
				</Combobox.InputGroup>
				<Combobox.Portal>
					<Combobox.Positioner sideOffset={6} className="ui-positioner">
						<Combobox.Popup className="ui-options">
							<Combobox.Empty>No results</Combobox.Empty>
							<Combobox.List>
								{(option: string) => (
									<Combobox.Item key={option} value={option}>
										{option}
										<Combobox.ItemIndicator>
											<Check ssr size={14} />
										</Combobox.ItemIndicator>
									</Combobox.Item>
								)}
							</Combobox.List>
						</Combobox.Popup>
					</Combobox.Positioner>
				</Combobox.Portal>
			</Combobox.Root>
			{error && <FieldMessage id={id}>{error}</FieldMessage>}
		</div>
	);
}
interface NumericProps extends FieldProps {
	value?: number | null;
	defaultValue?: number | null;
	onChange?: (value: number | null) => void;
	min?: number;
	max?: number;
	step?: number;
	locale?: string;
}
function NumericField({
	label,
	name,
	disabled,
	required,
	error,
	value,
	defaultValue,
	onChange,
	min,
	max,
	step,
	locale = "en-US",
	currency,
}: NumericProps & { currency?: string }) {
	const id = useId();
	return (
		<div data-slot="field">
			<NumberField.Root
				name={name}
				value={value}
				defaultValue={defaultValue ?? undefined}
				onValueChange={onChange}
				min={min}
				max={max}
				disabled={disabled}
				required={required}
				step={step}
				locale={locale}
				format={currency ? { style: "currency", currency } : undefined}
			>
				<NumberField.Group className="ui-field" data-stepper={!currency || undefined}>
					{!currency && (
						<NumberField.Decrement aria-label={"Decrease " + label.toLowerCase()}>
							<Minus ssr size={16} />
						</NumberField.Decrement>
					)}
					<NumberField.Input
						aria-label={label}
						placeholder={label}
						aria-invalid={!!error}
						aria-describedby={error ? id : undefined}
					/>
					{!currency && (
						<NumberField.Increment aria-label={"Increase " + label.toLowerCase()}>
							<Plus ssr size={16} />
						</NumberField.Increment>
					)}
				</NumberField.Group>
			</NumberField.Root>
			{error && <FieldMessage id={id}>{error}</FieldMessage>}
		</div>
	);
}
export function NumberStepper(props: NumericProps) {
	return <NumericField {...props} />;
}
export function CurrencyInput({
	currency = "USD",
	...props
}: NumericProps & { currency?: string }) {
	return <NumericField currency={currency} {...props} />;
}
