import "./theme.css";
import * as stylex from "@stylexjs/stylex";
import { Button as Press } from "@base-ui/react/button";
import { Switch as Track } from "@base-ui/react/switch";
import { Checkbox as Box } from "@base-ui/react/checkbox";
import { Select as List } from "@base-ui/react/select";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Radio } from "@base-ui/react/radio";
import { Input } from "@base-ui/react/input";
import { clsx } from "clsx";
import { useId, useState } from "react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Check, ChevronDown, CircleAlert, Close } from "./streamline";

export * from "./feedback";
export * from "./Grid";
export * from "./InspectionTools";
export * from "./inspection";
export * from "./fields";
export * from "./Calendar";
export * from "./Cards";
export { Dialog } from "@base-ui/react/dialog";
export { Combobox } from "@base-ui/react/combobox";
export * from "./ResponsiveDialog";
export * from "./CommandMenu";
export { Collapsible } from "@base-ui/react/collapsible";

const pulse = stylex.keyframes({ from: { opacity: 0.3 }, to: { opacity: 1 } });

const styles = stylex.create({
	base: {
		boxSizing: "border-box",
		fontFamily: "var(--body-face)",
		fontSize: "var(--text-body-m)",
		letterSpacing: "var(--tracking-body)",
		color: "var(--text-primary)",
		lineHeight: "var(--leading-compact)",
	},
	control: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 0,
		borderStyle: "solid",
		borderRadius: "var(--radius-full)",
		cursor: "pointer",
		transition:
			"background-color 160ms ease-out, color 160ms ease-out, border-color 160ms ease-out, transform 140ms var(--ease-out-quint), box-shadow 160ms ease-out",
		outline: {
			default: "none",
			":focus-visible": "2px solid var(--focus-ring)",
		},
		outlineOffset: 2,
	},
	buttonLabel: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		gap: "var(--spacing-2)",
	},
	button: {
		position: "relative",
		fontWeight: 500,
		transform: { default: "none", ":active": "scale(.97)" },
	},
	xl: { height: "var(--button-xl)", paddingInline: 32 },
	lg: { height: "var(--button-lg)", paddingInline: 24 },
	md: { height: "var(--button-md)", paddingInline: 20 },
	sm: { height: "var(--button-sm)", paddingInline: 12 },
	compact: { height: "var(--button-compact)", paddingInline: 16 },
	iconOnly: { aspectRatio: "1", paddingInline: 0, fontWeight: "inherit" },
	glass: {
		backgroundColor: { default: "var(--glass-background)", ":hover": "var(--glass-emphasis)" },
		backdropFilter: "var(--glass-filter)",
		boxShadow: "var(--shadow-elevation-2)",
		color: "var(--text-primary)",
	},
	primary: {
		backgroundColor: {
			default: "var(--interactive-primary)",
			":hover": "var(--interactive-primary-hover)",
		},
		color: "var(--interactive-on-primary)",
		boxShadow: "var(--shadow-elevation-1)",
	},
	"primary-elevated": {
		backgroundColor: "var(--background-primary)",
		borderWidth: 1,
		borderColor: {
			default: "var(--border-tertiary)",
			":hover": "var(--border-primary)",
		},
		boxShadow: "var(--shadow-elevation-1)",
	},
	secondary: {
		backgroundColor: {
			default: "var(--background-tertiary)",
			":hover": "var(--background-secondary)",
		},
	},
	tertiary: {
		backgroundColor: {
			default: "transparent",
			":hover": "var(--interactive-hover)",
		},
	},
	frost: { backdropFilter: "blur(12px)" },
	disabled: {
		cursor: "default",
		color: "var(--text-disabled)",
		backgroundColor: "var(--interactive-disabled)",
		boxShadow: "none",
		pointerEvents: "none",
	},
	hidden: { visibility: "hidden" },
	dots: {
		position: "absolute",
		fontSize: "var(--text-loading)",
		animationName: pulse,
		animationDuration: ".6s",
		animationDirection: "alternate",
		animationIterationCount: "infinite",
	},
	row: {
		display: "inline-flex",
		alignItems: "center",
		gap: "var(--spacing-3)",
		color: "var(--text-secondary)",
		cursor: "pointer",
	},
	track: {
		width: 40,
		height: 24,
		padding: 4,
		justifyContent: "flex-start",
		backgroundColor: "var(--text-tertiary)",
	},
	on: {
		backgroundColor: "var(--interactive-primary)",
		borderColor: "transparent",
		color: "var(--interactive-on-primary)",
	},
	thumb: {
		width: 16,
		height: 16,
		borderRadius: "50%",
		backgroundColor: "var(--interactive-knob)",
		transition: "transform .3s var(--ease-out-quint)",
	},
	offThumb: { backgroundColor: "var(--interactive-knob-disabled)" },
	shift: { transform: "translateX(16px)" },
	indicator: { display: "grid", placeItems: "center", lineHeight: 0 },
	box: {
		padding: 0,
		flexShrink: 0,
		boxSizing: "border-box",
		width: 20,
		height: 20,
		borderRadius: 6,
		borderWidth: 1,
		borderColor: "var(--border-secondary)",
		backgroundColor: "var(--background-primary)",
	},
	field: {
		transition:
			"border-color 160ms ease-out, box-shadow 160ms ease-out, background-color 160ms ease-out",
		borderRadius: "var(--radius-16)",
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: {
			default: "var(--border-secondary)",
			":hover": "var(--border-primary)",
			":focus-within": "var(--focus-ring)",
		},
		backgroundColor: "var(--background-primary)",
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		position: "relative",
		paddingInline: 16,
		minHeight: 48,
		textAlign: "start",
		boxShadow: {
			default: "none",
			":focus-within": "inset 0 0 0 1px var(--focus-ring)",
		},
	},
	invalid: {
		borderColor: "var(--status-error-primary)",
		boxShadow: "inset 0 0 0 1px var(--status-error-primary)",
	},
	small: { minHeight: 44, borderRadius: 12, paddingInline: 12 },
	compactSelect: {
		width: "auto",
		gap: 8,
		minHeight: "var(--button-md)",
		borderRadius: "var(--radius-full)",
		backgroundColor: "var(--background-tertiary)",
		borderColor: "transparent",
		fontWeight: 500,
		fontSize: "var(--text-label-compact)",
	},
	menu: {
		backgroundColor: "var(--surface-elevated)",
		borderRadius: 16,
		padding: 6,
		minWidth: "var(--anchor-width)",
		boxShadow: "var(--shadow-elevation-1)",
		maxHeight: "var(--available-height)",
		overflowY: "auto",
	},
	item: {
		transition: "background-color 140ms ease-out",
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		cursor: "pointer",
		padding: 12,
		borderRadius: 10,
		outline: "none",
	},
	highlight: { backgroundColor: "var(--interactive-hover)" },
	message: {
		display: "flex",
		alignItems: "flex-start",
		gap: 6,
		color: "var(--status-error-primary)",
		fontSize: "var(--text-label-compact)",

		paddingInline: "var(--message-inset, 0px)",
	},
	warning: { color: "var(--status-warning-primary)" },
	flush: { paddingInline: 0 },
	select: { gap: 8, maxWidth: "100%" },
	wide: { width: "100%" },
	inputWrap: { height: 56 },
	input: {
		borderWidth: 0,
		backgroundColor: "transparent",
		width: "100%",
		padding: 0,
		outline: "none",
		transform: "translateY(8px)",
	},
	label: {
		position: "absolute",
		pointerEvents: "none",
		color: "var(--text-secondary)",
		transition: "transform .2s",
		transformOrigin: "left",
	},
	raised: { transform: "translateY(-11px) scale(.75)" },
	segments: {
		display: "grid",
		gridAutoFlow: "column",
		gridAutoColumns: "1fr",
		backgroundColor: "var(--background-tertiary)",
		borderRadius: 40,
		padding: 6,
		gap: 6,
		height: 64,
	},
	short: { height: 48 },
	segment: {
		backgroundColor: "transparent",
		fontSize: "var(--text-label-compact)",
		fontWeight: 500,
		paddingInline: 12,
	},
	selected: {
		backgroundColor: "var(--surface-elevated-high)",
		color: "var(--text-primary)",
		boxShadow: "0 2px 6px var(--shadow-ambient)",
	},
});

type ButtonProps = Omit<ComponentProps<typeof Press>, "className"> & {
	variant?: "primary" | "primary-elevated" | "secondary" | "tertiary" | "quaternary";
	size?: "xl" | "lg" | "md" | "compact" | "sm";
	iconOnly?: boolean;
	frosted?: boolean;
	loading?: boolean;
	endIcon?: ReactElement;
	className?: string;
};

export function Button({
	variant = "primary",
	size = "lg",
	iconOnly,
	frosted,
	endIcon,
	loading,
	disabled,
	className,
	children,
	...props
}: ButtonProps) {
	return (
		<Press
			{...props}
			data-slot="button"
			data-size={size}
			data-icon-only={iconOnly || undefined}
			disabled={disabled || loading}
			aria-busy={loading}
			className={clsx(
				stylex.props(
					styles.base,
					styles.control,
					styles.button,
					styles[size],
					styles[variant === "quaternary" ? "secondary" : variant],
					variant === "quaternary" && styles.frost,
					iconOnly && styles.iconOnly,
					frosted && styles.glass,
					disabled && styles.disabled,
				).className,
				className,
			)}
		>
			<span
				{...stylex.props((iconOnly || endIcon) && styles.buttonLabel, loading && styles.hidden)}
			>
				{children}
				{endIcon}
			</span>
			{loading && (
				<span aria-label="Loading" {...stylex.props(styles.dots)}>
					•••
				</span>
			)}
		</Press>
	);
}

export function CloseButton({
	label,
	...props
}: Pick<ButtonProps, "className" | "onClick" | "frosted" | "style" | "type"> & { label: string }) {
	return (
		<Button
			{...props}
			aria-label={label}
			size="compact"
			variant={props.frosted ? "secondary" : "tertiary"}
			iconOnly
		>
			<Close ssr size={22} />
		</Button>
	);
}

export function OverlayCloseButton({ label, className }: { label: string; className: string }) {
	return (
		<CloseButton
			label={label}
			className={className}
			frosted
			style={{
				position: "absolute",
				width: "var(--button-compact)",
				height: "var(--button-compact)",
				borderRadius: "var(--radius-full)",
			}}
		/>
	);
}
type ToggleProps = {
	label: ReactNode;
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
	invalid?: boolean;
	readOnly?: boolean;
};

export function Switch({ label, checked, onChange, disabled, readOnly }: ToggleProps) {
	const id = useId();

	return (
		<span {...stylex.props(styles.base, styles.row)}>
			<label htmlFor={id}>{label}</label>
			<Track.Root
				id={id}
				data-slot="switch"
				checked={checked}
				disabled={disabled}
				readOnly={readOnly}
				onCheckedChange={onChange}
				{...stylex.props(styles.control, styles.track, checked && styles.on)}
			>
				<Track.Thumb
					{...stylex.props(
						styles.thumb,
						checked && styles.shift,
						(disabled || readOnly) && styles.offThumb,
					)}
				/>
			</Track.Root>
		</span>
	);
}

export function Checkbox({ label, checked, onChange, disabled, invalid, readOnly }: ToggleProps) {
	return (
		<label {...stylex.props(styles.base, styles.row)}>
			<Box.Root
				data-slot="checkbox"
				checked={checked}
				onCheckedChange={onChange}
				disabled={disabled}
				readOnly={readOnly}
				aria-invalid={invalid}
				{...stylex.props(
					styles.control,
					styles.box,
					checked && styles.on,
					invalid && styles.invalid,
					disabled && styles.disabled,
				)}
			>
				<Box.Indicator {...stylex.props(styles.indicator)}>
					<Check ssr size={12} />
				</Box.Indicator>
			</Box.Root>
			{label}
		</label>
	);
}

export function FieldMessage({
	children,
	id,
	tone,
	flush,
}: {
	children: ReactNode;
	id?: string;
	tone?: "warning" | "error";
	flush?: boolean;
}) {
	return (
		<div
			id={id}
			data-slot="field-message"
			role={id ? "alert" : undefined}
			{...stylex.props(
				styles.base,
				styles.message,
				tone === "warning" && styles.warning,
				flush && styles.flush,
			)}
		>
			<CircleAlert ssr size={16} style={{ flexShrink: 0, marginTop: 2 }} />
			{children}
		</div>
	);
}

export function TextField({
	label,
	error,
	className,
	...props
}: ComponentProps<"input"> & { label: string; error?: string }) {
	const id = useId();
	const [focused, setFocused] = useState(false);
	const [filled, setFilled] = useState(Boolean(props.defaultValue));

	return (
		<div data-slot="text-field" className={clsx(stylex.props(styles.wide).className, className)}>
			<label
				{...stylex.props(
					styles.base,
					styles.field,
					styles.wide,
					styles.inputWrap,
					!!error && styles.invalid,
					props.disabled && styles.disabled,
				)}
				onFocus={() => setFocused(true)}
				onBlur={() => setFocused(false)}
			>
				<span
					{...stylex.props(
						styles.label,
						(focused || (props.value === undefined ? filled : Boolean(props.value))) &&
							styles.raised,
					)}
				>
					{label}
				</span>
				<Input
					{...props}
					aria-invalid={!!error}
					aria-describedby={error ? id : props["aria-describedby"]}
					onValueChange={(value) => setFilled(!!value)}
					{...stylex.props(styles.base, styles.input)}
				/>
			</label>
			{error && <FieldMessage id={id}>{error}</FieldMessage>}
		</div>
	);
}

type Choices<Value extends string> = {
	options: ReadonlyArray<{ value: Value; label: string }>;
	onChange: (value: Value) => void;
	disabled?: boolean;
	"aria-label": string;
};

export function Select<Value extends string>({
	options,
	value,
	onChange,
	disabled,
	size,
	className,
	...props
}: Choices<Value> & {
	value: Value;
	size?: "md" | "sm" | "compact";
	className?: string;
	"aria-invalid"?: boolean;
	"aria-describedby"?: string;
}) {
	return (
		<List.Root<Value>
			items={options}
			value={value}
			disabled={disabled}
			onValueChange={(next) => {
				if (next !== null) {
					onChange(next);
				}
			}}
		>
			<List.Trigger
				{...props}
				data-slot="select"
				data-size={size ?? "md"}
				className={clsx(
					className,
					stylex.props(
						styles.base,
						styles.control,
						styles.field,
						styles.select,
						!className && styles.wide,
						size === "sm" && styles.small,
						size === "compact" && styles.compactSelect,
						props["aria-invalid"] && styles.invalid,
						disabled && styles.disabled,
					).className,
				)}
			>
				<List.Value />
				<ChevronDown ssr size={size === "compact" ? 14 : 18} />
			</List.Trigger>
			<List.Portal>
				<List.Positioner sideOffset={6}>
					<List.Popup {...stylex.props(styles.base, styles.menu)}>
						{options.map((option) => (
							<List.Item
								key={option.value}
								value={option.value}
								className={(state) =>
									stylex.props(styles.item, state.highlighted && styles.highlight).className
								}
							>
								<List.ItemText>{option.label}</List.ItemText>
								<List.ItemIndicator>
									<Check size={16} />
								</List.ItemIndicator>
							</List.Item>
						))}
					</List.Popup>
				</List.Positioner>
			</List.Portal>
		</List.Root>
	);
}

export function SegmentedControl<Value extends string>({
	options,
	value,
	onChange,
	size,
	error,
	...props
}: Choices<Value> & {
	value?: Value;
	size?: "default" | "compact" | "small";
	required?: boolean;
	error?: string;
}) {
	const id = useId();

	return (
		<div>
			<RadioGroup
				{...props}
				data-slot="segmented-control"
				value={value ?? null}
				onValueChange={(next) => {
					if (next !== null) {
						onChange(next);
					}
				}}
				aria-invalid={!!error}
				aria-describedby={error ? id : undefined}
				{...stylex.props(
					styles.base,
					styles.segments,
					size === "compact" && styles.lg,
					size === "small" && styles.short,
					!!error && styles.invalid,
					props.disabled && styles.disabled,
				)}
			>
				{options.map((option) => (
					<Radio.Root
						value={option.value}
						key={option.value}
						{...stylex.props(
							styles.control,
							styles.segment,
							value === option.value && styles.selected,
						)}
					>
						{option.label}
					</Radio.Root>
				))}
			</RadioGroup>
			{error && <FieldMessage id={id}>{error}</FieldMessage>}
		</div>
	);
}
