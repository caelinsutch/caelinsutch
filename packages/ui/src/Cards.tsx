import { RadioGroup } from "@base-ui/react/radio-group";
import { Radio } from "@base-ui/react/radio";
import { Checkbox } from "@base-ui/react/checkbox";
import { Check } from "./streamline";
import type { ReactNode } from "react";
import "./cards.css";

export function Card({ media, children }: { media?: ReactNode; children: ReactNode }) {
	return (
		<article data-slot="card">
			{media}
			{children}
		</article>
	);
}
export const OptionGroup = RadioGroup;
type OptionProps = {
	label: string;
	description?: string;
	detail?: ReactNode;
	disabled?: boolean;
} & (
	| { value: string; multiple?: false }
	| { multiple: true; checked: boolean; onChange: (checked: boolean) => void }
);
export function OptionCard(props: OptionProps) {
	return (
		<label data-slot="option-card">
			{props.multiple ? (
				<Checkbox.Root
					disabled={props.disabled}
					checked={props.checked}
					onCheckedChange={props.onChange}
				>
					<Checkbox.Indicator>
						<Check ssr size={12} />
					</Checkbox.Indicator>
				</Checkbox.Root>
			) : (
				<Radio.Root disabled={props.disabled} value={props.value}>
					<Radio.Indicator />
				</Radio.Root>
			)}
			<span>
				{props.label}
				{props.description && <small>{props.description}</small>}
			</span>
			{props.detail}
		</label>
	);
}
