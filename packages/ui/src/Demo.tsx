import { Preview } from "./Preview";
import {
	AccordionEntry,
	CalloutEntry,
	FieldMessageEntry,
	BadgeEntry,
	ButtonEntry,
	CheckboxEntry,
	SelectEntry,
	InputEntry,
	PaginationEntry,
	PhoneFieldEntry,
	SegmentedControlEntry,
	StatusTrackerEntry,
	SwitchEntry,
	TooltipEntry,
	BUTTON_CONTROLS,
	BADGE_CONTROLS,
	SELECT_CONTROLS,
	SEGMENTED_CONTROLS,
} from "./gallery";
import { FaqEntry } from "./marcom";
import { Controls } from "./controls";
import type { GalleryControl } from "./controls";
import ModalEntry from "./ModalEntry";
import { ComboboxEntry, StepperEntry, CurrencyEntry } from "./FieldEntries";
import { CardEntry, CalendarEntry, OptionEntry } from "./CardEntries";
const demos = {
	card: CardEntry,
	callout: CalloutEntry,
	"field-message": FieldMessageEntry,
	calendar: CalendarEntry,
	"option-card": OptionEntry,
	"combobox-select": ComboboxEntry,
	"number-stepper": StepperEntry,
	"currency-input": CurrencyEntry,
	modal: ModalEntry,
	accordion: AccordionEntry,
	badge: BadgeEntry,
	button: ButtonEntry,
	checkbox: CheckboxEntry,
	select: SelectEntry,
	input: InputEntry,
	pagination: PaginationEntry,
	"phone-field": PhoneFieldEntry,
	"segmented-control": SegmentedControlEntry,
	"status-tracker": StatusTrackerEntry,
	switch: SwitchEntry,
	tooltip: TooltipEntry,
	"faq-accordion": () => (
		<Preview>
			<FaqEntry />
		</Preview>
	),
};
const options: Partial<Record<keyof typeof demos, ReadonlyArray<GalleryControl>>> = {
	button: BUTTON_CONTROLS,
	badge: BADGE_CONTROLS,
	select: SELECT_CONTROLS,
	"segmented-control": SEGMENTED_CONTROLS,
	"phone-field": [{ kind: "switch", id: "callingCode", label: "Country code", initial: true }],
};
export default function Demo({ slug }: { slug: keyof typeof demos }) {
	const Example = demos[slug];
	const controls = options[slug];
	return controls ? (
		<Controls controls={controls}>
			<Example />
		</Controls>
	) : (
		<Example />
	);
}
