import "./not-found.css";
import "./gallery-theme.css";
import * as marketing from "./marcom";
import { lazy, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { clsx as cn } from "clsx";
import { ArrowUpRight, Plus as PlusIcon } from "./streamline";
import { ForcedFocus } from "../gallery-source/component-gallery/entries/forced-focus";
import { useGalleryControl } from "../gallery-source/component-gallery/gallery-controls";
import type {
	GalleryControl,
	GalleryOptionsControl,
} from "../gallery-source/component-gallery/gallery-controls";
import {
	Button,
	CloseButton,
	Switch,
	Checkbox,
	Select,
	TextField,
	FieldMessage,
	SegmentedControl,
	AccordionCard,
	AccordionCards,
	Badge,
	Callout,
	Tooltip,
	Pagination,
	StatusTracker,
} from "./index";
import type { Tone, BadgeTone, BadgeVariant } from "./index";

export type ButtonVariantChoice =
	| "primary"
	| "primary-elevated"
	| "secondary"
	| "tertiary"
	| "quaternary";

export const BUTTON_VARIANT: GalleryOptionsControl<ButtonVariantChoice> = {
	kind: "options",
	id: "variant",
	label: "Variant",
	initial: "primary",
	placement: "card",
	options: [
		{ value: "primary", label: "Primary" },
		{ value: "primary-elevated", label: "Primary elevated" },
		{ value: "secondary", label: "Secondary" },
		{ value: "tertiary", label: "Tertiary" },
		{ value: "quaternary", label: "Quaternary" },
	],
};

export type ButtonSizeChoice = "xl" | "lg" | "md" | "compact" | "sm";

export const BUTTON_SIZE: GalleryOptionsControl<ButtonSizeChoice> = {
	kind: "options",
	id: "size",
	label: "Size",
	initial: "lg",
	placement: "card",
	options: [
		{ value: "xl", label: "Extra large" },
		{ value: "lg", label: "Large" },
		{ value: "md", label: "Medium" },
		{ value: "compact", label: "Compact" },
		{ value: "sm", label: "Small" },
	],
};

export const BUTTON_CONTROLS: ReadonlyArray<GalleryControl> = [BUTTON_VARIANT, BUTTON_SIZE];

export type BadgeVariantChoice =
	| "primary"
	| "secondary"
	| "tertiary"
	| "success"
	| "destructive"
	| "warning"
	| "info";

export const BADGE_VARIANT: GalleryOptionsControl<BadgeVariantChoice> = {
	kind: "options",
	id: "variant",
	label: "Variant",
	initial: "primary",
	placement: "card",
	options: [
		{ value: "primary", label: "Primary" },
		{ value: "secondary", label: "Secondary" },
		{ value: "tertiary", label: "Tertiary" },
		{ value: "success", label: "Success" },
		{ value: "destructive", label: "Error" },
		{ value: "warning", label: "Warning" },
		{ value: "info", label: "Info" },
	],
};

export const BADGE_CONTROLS: ReadonlyArray<GalleryControl> = [BADGE_VARIANT];

export type SelectSizeChoice = "md" | "sm";

export const SELECT_SIZE: GalleryOptionsControl<SelectSizeChoice> = {
	kind: "options",
	id: "size",
	label: "Size",
	initial: "md",
	placement: "card",
	options: [
		{ value: "md", label: "Medium" },
		{ value: "sm", label: "Small" },
	],
};

export const SELECT_CONTROLS: ReadonlyArray<GalleryControl> = [SELECT_SIZE];

export type SegmentedSizeChoice = "default" | "compact" | "small";

export const SEGMENTED_SIZE: GalleryOptionsControl<SegmentedSizeChoice> = {
	kind: "options",
	id: "size",
	label: "Size",
	initial: "default",
	placement: "card",
	options: [
		{ value: "default", label: "Default" },
		{ value: "compact", label: "Compact" },
		{ value: "small", label: "Small" },
	],
};

export const SEGMENTED_CONTROLS: ReadonlyArray<GalleryControl> = [SEGMENTED_SIZE];

function Specimen({
	label,
	centered = false,
	children,
}: {
	label: string;

	centered?: boolean;
	children: ReactNode;
}): ReactElement {
	return (
		<div
			data-specs-skip-padding
			data-gallery-divider
			className={cn(
				"grid gap-x-4 gap-y-4 border-t border-border-tertiary py-12 first:border-t-0 first:pt-0",

				centered ? "site-desktop:grid-cols-12" : "mobile:grid-cols-12",
			)}
		>
			<h2
				className={cn(
					"type-label-m-emphasis text-text-secondary",
					centered ? "site-desktop:col-span-3" : "mobile:col-span-4",
				)}
			>
				{label}
			</h2>
			<div
				className={cn(
					"flex flex-wrap items-center gap-4",

					centered
						? "justify-center mobile:pl-1 site-desktop:col-span-6 site-desktop:pl-0 *:w-full"
						: "mobile:col-span-8 mobile:pr-1 *:max-w-160",
				)}
			>
				{children}
			</div>
		</div>
	);
}

function Specimens({
	playground,
	centered = false,
	children,
}: {
	playground?: ReactNode;

	centered?: boolean;
	children: ReactNode;
}): ReactElement {
	return (
		<div data-specs-chrome className="flex w-full flex-col px-6 mobile:px-0">
			{playground ? (
				<div
					data-specs-chrome
					data-gallery-card
					className="rounded-surface bg-background-tertiary mb-12 grid aspect-square items-center gap-x-4 px-6 py-24 mobile:aspect-video site-desktop:grid-cols-12 site-desktop:px-0 [:root[data-gallery-narrow]_&]:-mx-6 [:root[data-gallery-narrow]_&]:aspect-auto [:root[data-gallery-narrow]_&]:min-h-(--gallery-card-height) [:root[data-gallery-narrow]_&]:rounded-none mobile:[:root[data-gallery-narrow]_&]:mx-0"
				>
					<div
						className={cn(
							"flex flex-wrap items-center justify-center gap-4",
							centered
								? "*:w-full site-desktop:col-span-6 site-desktop:col-start-4"
								: "site-desktop:col-span-12",
						)}
					>
						{playground}
					</div>
				</div>
			) : null}
			<div className="flex flex-col">{children}</div>
		</div>
	);
}

function ButtonPlayground(): ReactElement {
	const [loading, setLoading] = useState(false);
	const variant = useGalleryControl(BUTTON_VARIANT);
	const size = useGalleryControl(BUTTON_SIZE);

	return (
		<Button
			variant={variant}
			size={size}
			loading={loading}
			onClick={() => {
				setLoading(true);
				window.setTimeout(() => setLoading(false), 1500);
			}}
		>
			Get started
		</Button>
	);
}

export function ButtonEntry(): ReactElement {
	return (
		<Specimens playground={<ButtonPlayground />}>
			<Specimen label="Close">
				<CloseButton label="Close" />
				<CloseButton label="Close overlay" frosted />
			</Specimen>
			<Specimen label="Trailing icon">
				<Button size="md" endIcon={<ArrowUpRight size={18} />}>
					Get in touch
				</Button>
			</Specimen>
			{BUTTON_VARIANT.options.map(({ value: variant, label }) => (
				<Specimen key={variant} label={label}>
					{BUTTON_SIZE.options.map(({ value: size }) => (
						<Button key={size} variant={variant} size={size}>
							Get started
						</Button>
					))}
					<Button variant={variant} disabled>
						Disabled
					</Button>
					<Button variant={variant} loading>
						Loading
					</Button>
					<ForcedFocus>
						<Button variant={variant}>Focus</Button>
					</ForcedFocus>
				</Specimen>
			))}
		</Specimens>
	);
}

function ToggleSpecimens({
	Control,
	children,
}: {
	Control: typeof Switch | typeof Checkbox;

	children?: ReactNode;
}): ReactElement {
	const [checked, setChecked] = useState(true);

	return (
		<Specimens
			playground={
				<div className="w-fit">
					<Control label="Label" checked={checked} onChange={setChecked} />
				</div>
			}
		>
			<Specimen label="Focus">
				<ForcedFocus>
					<div className="w-fit">
						<Control label="Label" checked onChange={() => {}} />
					</div>
				</ForcedFocus>
			</Specimen>
			<Specimen label="Off">
				<div className="w-fit">
					<Control label="Label" checked={false} onChange={() => {}} />
				</div>
			</Specimen>
			<Specimen label="On">
				<div className="w-fit">
					<Control label="Label" checked onChange={() => {}} />
				</div>
			</Specimen>
			<Specimen label="Disabled off">
				<div className="w-fit">
					<Control label="Label" checked={false} onChange={() => {}} disabled />
				</div>
			</Specimen>
			<Specimen label="Disabled on">
				<div className="w-fit">
					<Control label="Label" checked onChange={() => {}} disabled />
				</div>
			</Specimen>
			{children}
		</Specimens>
	);
}

export function SwitchEntry(): ReactElement {
	return <ToggleSpecimens Control={Switch} />;
}

export function CheckboxEntry(): ReactElement {
	return (
		<ToggleSpecimens Control={Checkbox}>
			<Specimen label="Error">
				<div className="w-fit">
					<Checkbox label="Label" checked={false} onChange={() => {}} invalid />
				</div>
			</Specimen>
		</ToggleSpecimens>
	);
}

const PRIORITIES = [
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
	{ value: "low", label: "Low" },
] as const;

export function SelectEntry(): ReactElement {
	const [priority, setPriority] = useState<(typeof PRIORITIES)[number]["value"]>("medium");

	const playgroundSize = useGalleryControl(SELECT_SIZE);

	return (
		<Specimens
			playground={
				<Select
					aria-label="Priority"
					size={playgroundSize}
					value={priority}
					onChange={setPriority}
					options={PRIORITIES}
					className="w-72"
				/>
			}
		>
			{SELECT_SIZE.options.map(({ value: size, label }) => (
				<Specimen key={size} label={label}>
					<Select
						aria-label="Priority"
						size={size}
						value={priority}
						onChange={setPriority}
						options={PRIORITIES}
						className="w-72"
					/>
					<Select
						aria-label="Priority"
						size={size}
						value={priority}
						onChange={setPriority}
						options={PRIORITIES}
						disabled
						className="w-72"
					/>
				</Specimen>
			))}
			<Specimen label="Compact">
				<Select
					aria-label="Priority"
					size="compact"
					value={priority}
					onChange={setPriority}
					options={PRIORITIES}
				/>
				<Select
					aria-label="Priority"
					size="compact"
					value={priority}
					onChange={setPriority}
					options={PRIORITIES}
					disabled
				/>
			</Specimen>
			<Specimen label="Error">
				<div className="w-72">
					<Select
						aria-label="Priority"
						aria-invalid
						aria-describedby="select-specimen-error"
						value={priority}
						onChange={setPriority}
						options={PRIORITIES}
					/>
					<FieldMessage id="select-specimen-error">Select a priority</FieldMessage>
				</div>
			</Specimen>
			<Specimen label="Focus">
				<ForcedFocus>
					<Select
						aria-label="Priority"
						value={priority}
						onChange={setPriority}
						options={PRIORITIES}
						className="w-72"
					/>
				</ForcedFocus>
			</Specimen>
		</Specimens>
	);
}

export function InputEntry(): ReactElement {
	return (
		<Specimens
			playground={
				<div className="w-full max-w-96">
					<TextField label="Email" type="email" />
				</div>
			}
		>
			<Specimen label="Empty">
				<TextField label="Label" className="max-w-96" />
			</Specimen>
			<Specimen label="Filled">
				<TextField label="Label" defaultValue="alex@example.com" className="max-w-96" />
			</Specimen>
			<Specimen label="Focus">
				<ForcedFocus>
					<TextField label="Label" className="max-w-96" />
				</ForcedFocus>
			</Specimen>
			<Specimen label="Error">
				<div className="w-full max-w-96">
					<TextField
						label="Label"
						defaultValue="not-an-email"
						error="Enter an email address like name@example.com"
					/>
				</div>
			</Specimen>
			<Specimen label="Read-only">
				<TextField label="Label" readOnly defaultValue="alex@example.com" className="max-w-96" />
			</Specimen>
			<Specimen label="Read-only, long value">
				<TextField
					label="Label"
					readOnly
					defaultValue="design-and-development-team-notifications@example.com"
					className="max-w-96"
				/>
			</Specimen>
			<Specimen label="Disabled">
				<TextField label="Label" disabled defaultValue="alex@example.com" className="max-w-96" />
			</Specimen>
		</Specimens>
	);
}

export function FieldMessageEntry(): ReactElement {
	return (
		<Specimens>
			<Specimen label='tone="error"'>
				<FieldMessage>Enter a 6-digit verification code</FieldMessage>
			</Specimen>
			<Specimen label='tone="warning"'>
				<FieldMessage tone="warning">
					Continuing without this detail may limit available results
				</FieldMessage>
			</Specimen>
			<Specimen label="flush">
				<FieldMessage flush>Select at least one option to continue</FieldMessage>
			</Specimen>
		</Specimens>
	);
}

const BADGE_LOOKS = {
	primary: { variant: "primary" },
	secondary: { variant: "secondary" },
	tertiary: { variant: "tertiary" },
	success: { tone: "success" },
	destructive: { tone: "destructive" },
	warning: { tone: "warning" },
	info: { tone: "info" },
} as const satisfies Record<BadgeVariantChoice, { variant?: BadgeVariant; tone?: BadgeTone }>;

function BadgePlayground(): ReactElement {
	const choice = useGalleryControl(BADGE_VARIANT);

	const label = BADGE_VARIANT.options.find((option) => option.value === choice)?.label;

	return <Badge {...BADGE_LOOKS[choice]}>{label}</Badge>;
}

const TONE_LABEL = {
	success: "Success",
	warning: "Warning",
	destructive: "Error",
	neutral: "Neutral",
} as const satisfies Record<Tone, string>;

const BADGE_TONE_LABELS = [
	["success", "Working normally"],
	["warning", "Slow or partly working"],
	["destructive", "Not working for some people"],
	["neutral", "Status unknown"],
] as const satisfies ReadonlyArray<readonly [Tone, string]>;

export function BadgeEntry(): ReactElement {
	return (
		<Specimens playground={<BadgePlayground />}>
			{BADGE_VARIANT.options.map(({ value, label }) => (
				<Specimen key={value} label={label}>
					<Badge {...BADGE_LOOKS[value]}>Label</Badge>
					<Badge {...BADGE_LOOKS[value]}>
						<PlusIcon size={16} aria-hidden data-icon="only" />
						<span className="sr-only">Add</span>
					</Badge>
				</Specimen>
			))}
			{BADGE_TONE_LABELS.map(([tone, ...labels]) => (
				<Specimen key={tone} label={`${TONE_LABEL[tone]} status`}>
					{labels.map((label) => (
						<Badge key={label} status={tone}>
							{label}
						</Badge>
					))}
				</Specimen>
			))}
			<Specimen label="Wrap">
				{BADGE_TONE_LABELS.map(([tone, label]) => (
					<Badge key={tone} status={tone} wrap>
						{label}
					</Badge>
				))}
			</Specimen>
		</Specimens>
	);
}

const TOOLTIP_TEXT =
	"We use your location to find stores near you. It isn’t saved or shared with anyone.";

export function TooltipEntry(): ReactElement {
	return (
		<Specimens
			playground={
				<>
					<Tooltip label="Copy link">
						<Button variant="primary-elevated">Share</Button>
					</Tooltip>
					<Tooltip size="text" label={TOOLTIP_TEXT}>
						<Button variant="primary-elevated">Why we ask</Button>
					</Tooltip>
				</>
			}
		>
			<Specimen label="Label">
				<Tooltip label="Copy link" side="right" open>
					<Button variant="secondary">Share</Button>
				</Tooltip>
			</Specimen>
			<Specimen label="Long text">
				{}
				<div className="pt-20 mobile:pt-0">
					<Tooltip size="text" side="right" open label={TOOLTIP_TEXT}>
						<Button variant="secondary">Why we ask</Button>
					</Tooltip>
				</div>
			</Specimen>
		</Specimens>
	);
}

const CALLOUT_MESSAGES = [
	["success", "All services are working normally"],
	["warning", "Some services are slow or partly working"],
	["destructive", "Some services are not working"],
	["neutral", "We cannot confirm the status of every service right now"],
] as const satisfies ReadonlyArray<readonly [Tone, string]>;

export function CalloutEntry(): ReactElement {
	return (
		<Specimens>
			{CALLOUT_MESSAGES.map(([tone, message]) => (
				<Specimen key={tone} label={TONE_LABEL[tone]}>
					<Callout tone={tone}>{message}</Callout>
				</Specimen>
			))}
		</Specimens>
	);
}

function AccordionSpecimenItem({
	value,
	children,
}: {
	value: string;
	children: ReactNode;
}): ReactElement {
	return (
		<AccordionCard value={value} title="Label">
			<p className="text-secondary">{children}</p>
		</AccordionCard>
	);
}

export function AccordionEntry(): ReactElement {
	return (
		<Specimens
			playground={
				<AccordionCards className="w-full max-w-160">
					{["first", "second"].map((value) => (
						<AccordionSpecimenItem key={value} value={value}>
							Panel content sits under a divider and uses the secondary text colour.
						</AccordionSpecimenItem>
					))}
				</AccordionCards>
			}
		>
			<Specimen label="Closed">
				<AccordionCards className="w-full">
					<AccordionSpecimenItem value="closed">Panel content.</AccordionSpecimenItem>
				</AccordionCards>
			</Specimen>
			<Specimen label="Focus">
				<ForcedFocus>
					<AccordionCards className="w-full max-w-160">
						<AccordionSpecimenItem value="focus">Panel content.</AccordionSpecimenItem>
					</AccordionCards>
				</ForcedFocus>
			</Specimen>
			<Specimen label="Open">
				<AccordionCards multiple defaultValue={["open"]} className="w-full">
					<AccordionSpecimenItem value="open">
						Panel content sits under a divider and uses the secondary text colour.
					</AccordionSpecimenItem>
					<AccordionSpecimenItem value="next">Panel content.</AccordionSpecimenItem>
				</AccordionCards>
			</Specimen>
		</Specimens>
	);
}

const SEGMENTS = [
	{ value: "one", label: "Label" },
	{ value: "two", label: "Label" },
] as const;

function SegmentedSpecimen(
	props: Omit<
		Parameters<typeof SegmentedControl<string>>[0],
		"value" | "onChange" | "options" | "aria-label"
	> & {
		initial?: string;
	},
): ReactElement {
	const { initial, ...rest } = props;
	const [value, setValue] = useState(initial);

	return (
		<SegmentedControl
			aria-label="Label"
			options={SEGMENTS}
			value={value}
			onChange={setValue}
			{...rest}
		/>
	);
}

export function SegmentedControlEntry(): ReactElement {
	const playgroundSize = useGalleryControl(SEGMENTED_SIZE);

	return (
		<Specimens playground={<SegmentedSpecimen initial="one" size={playgroundSize} />}>
			<Specimen label="Default">
				<SegmentedSpecimen />
			</Specimen>
			<Specimen label="Focus">
				<ForcedFocus>
					<SegmentedSpecimen initial="one" />
				</ForcedFocus>
			</Specimen>
			<Specimen label="Selected">
				<SegmentedSpecimen initial="one" />
			</Specimen>
			<Specimen label="Compact">
				<SegmentedSpecimen initial="one" size="compact" />
			</Specimen>
			<Specimen label="Error">
				<SegmentedSpecimen required error="Choose an option" />
			</Specimen>
			<Specimen label="Disabled">
				<SegmentedSpecimen initial="one" disabled />
			</Specimen>
		</Specimens>
	);
}

function PaginationSpecimen({
	initial,
	pageCount,
}: {
	initial: number;
	pageCount: number;
}): ReactElement {
	const [page, setPage] = useState(initial);

	return (
		<Pagination label="Results pages" page={page} pageCount={pageCount} onPageChange={setPage} />
	);
}

export function PaginationEntry(): ReactElement {
	const [page, setPage] = useState(1);

	return (
		<Specimens playground={<PaginationSpecimen initial={5} pageCount={11} />}>
			<Specimen label="Few pages">
				<PaginationSpecimen initial={1} pageCount={4} />
			</Specimen>
			<Specimen label="First · Last page">
				<PaginationSpecimen initial={1} pageCount={11} />
				<PaginationSpecimen initial={11} pageCount={11} />
			</Specimen>
			<Specimen label="Focus">
				<ForcedFocus>
					<PaginationSpecimen initial={1} pageCount={4} />
				</ForcedFocus>
			</Specimen>
			<Specimen label="Summary">
				<Pagination
					label="Table rows"
					className="w-80"
					page={page}
					pageCount={5}
					onPageChange={setPage}
					summary={`${page * 10 - 9}–${page * 10} of 50`}
					previousLabel="Previous rows"
					nextLabel="Next rows"
				/>
			</Specimen>
		</Specimens>
	);
}

const STATUS_STEPS = [{ label: "Label" }, { label: "Label" }, { label: "Label" }];

function StatusTrackerPlayground(): ReactElement {
	const [current, setCurrent] = useState(1);

	return (
		<div className="flex w-full max-w-160 flex-col items-center gap-6">
			<StatusTracker label="Request status" steps={STATUS_STEPS} currentStep={current} />
			<div className="flex gap-3">
				<Button
					variant="primary-elevated"
					size="sm"
					disabled={current === 0}
					onClick={() => setCurrent(current - 1)}
				>
					Back
				</Button>
				<Button
					size="sm"
					disabled={current === STATUS_STEPS.length}
					onClick={() => setCurrent(current + 1)}
				>
					Next
				</Button>
			</div>
		</div>
	);
}

export function StatusTrackerEntry(): ReactElement {
	return (
		<Specimens playground={<StatusTrackerPlayground />}>
			{[
				{ label: "First step", currentStep: 0 },
				{ label: "Middle step", currentStep: 1 },
				{ label: "Complete", currentStep: STATUS_STEPS.length },
			].map((specimen) => (
				<Specimen key={specimen.label} label={specimen.label}>
					<StatusTracker
						label="Request status"
						steps={STATUS_STEPS}
						currentStep={specimen.currentStep}
					/>
				</Specimen>
			))}
			<Specimen label="Compact">
				<StatusTracker
					label="Request status"
					steps={STATUS_STEPS}
					currentStep={1}
					variant="compact"
				/>
			</Specimen>
		</Specimens>
	);
}

const DialCode = lazy(() => import("./dial-code"));

function PhoneExample({
	hidden = false,
	digits,
	error,
	disabled,
}: {
	hidden?: boolean;
	digits?: string;
	error?: string;
	disabled?: boolean;
}) {
	return (
		<div className="flex w-full max-w-96 items-start gap-2">
			{!hidden && <DialCode disabled={disabled} />}
			<TextField
				label="Phone number"
				type="tel"
				defaultValue={digits}
				error={error}
				disabled={disabled}
			/>
		</div>
	);
}

export function PhoneFieldEntry() {
	const showCode = useGalleryControl({
		kind: "switch",
		label: "Country code",
		id: "callingCode",
		initial: true,
	});

	return (
		<Specimens playground={<PhoneExample hidden={!showCode} />}>
			<Specimen label="Empty">
				<PhoneExample />
			</Specimen>
			<Specimen label="Without country code">
				<PhoneExample hidden />
			</Specimen>
			<Specimen label="Filled">
				<PhoneExample digits="7700 900123" />
			</Specimen>
			<Specimen label="Focus">
				<ForcedFocus>
					<PhoneExample />
				</ForcedFocus>
			</Specimen>
			<Specimen label="Error">
				<PhoneExample digits="7700" error="Enter a complete phone number" />
			</Specimen>
			<Specimen label="Disabled">
				<PhoneExample disabled digits="7700 900123" />
			</Specimen>
		</Specimens>
	);
}

const entries = {
	...marketing,
	PhoneFieldEntry,
	IconsEntry: lazy(() => import("./icons")),
	ButtonEntry,
	SwitchEntry,
	CheckboxEntry,
	SelectEntry,
	InputEntry,
	FieldMessageEntry,
	BadgeEntry,
	CalloutEntry,
	TooltipEntry,
	AccordionEntry,
	SegmentedControlEntry,
	PaginationEntry,
	StatusTrackerEntry,
};

const mount = document.querySelector<HTMLElement>("[data-stylex-entry]");
if (!mount) {
	throw new Error("Missing gallery entry");
}
const Entry = Object.entries(entries).find(([key]) => key === mount.dataset.stylexEntry)?.[1];
if (!Entry) {
	throw new Error("Unknown gallery entry");
}

createRoot(mount).render(<Entry />);
