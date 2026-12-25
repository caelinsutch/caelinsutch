import "./theme.css";
import {
	choiceClass,
	indicatorProps,
	fieldProps,
	interaction,
	menuProps,
	optionClass,
} from "./patterns";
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
import { Check, ChevronDown, CircleAlert, Close, More } from "./streamline";

export * from "./feedback";
export * from "./Grid";
export * from "./ScrollFade";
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
	control: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 0,
		borderStyle: "solid",
		borderRadius: "var(--radius-pill)",
		cursor: "pointer",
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
	},
	press: {
		// Keep foreground and surface changes in sync, independent of the press timing.
		transition:
			"background-color var(--duration-fast) ease-out, color var(--duration-fast) ease-out, border-color var(--duration-fast) ease-out, box-shadow var(--duration-fast) ease-out, scale var(--press-duration, var(--duration-short)) var(--press-easing, var(--ease-out-quint)), var(--press-motion, transform var(--duration-short) var(--ease-out-quint))",
		scale: { default: "none", ":active": "var(--press-scale, .97)" },
	},
	xl: { height: "var(--button-xl)", paddingInline: "var(--spacing-8)" },
	lg: { height: "var(--button-lg)", paddingInline: "var(--spacing-6)" },
	md: { height: "var(--button-md)", paddingInline: "var(--spacing-5)" },
	sm: { height: "var(--button-sm)", paddingInline: "var(--spacing-3)" },
	compact: { height: "var(--button-compact)", paddingInline: "var(--spacing-4)" },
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
		borderWidth: "var(--border-width)",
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
	frost: { backdropFilter: "blur(12px)" },
	hidden: { visibility: "hidden" },
	dots: {
		position: "absolute",
		display: "inline-flex",
		animationName: pulse,
		animationDuration: "var(--duration-pulse)",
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
		padding: "var(--spacing-1)",
		justifyContent: "flex-start",
		backgroundColor: "var(--interactive-track-off)",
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
		transition: "transform var(--duration-smooth) var(--ease-out-quint)",
	},
	offThumb: { backgroundColor: "var(--interactive-knob-disabled)" },
	shift: { transform: "translateX(16px)" },
	message: {
		display: "flex",
		alignItems: "flex-start",
		gap: "var(--spacing-1-5)",
		color: "var(--status-error-primary)",
		fontSize: "var(--text-label-compact)",
		paddingInline: "var(--message-inset, 0px)",
	},
	warning: { color: "var(--status-warning-primary)" },
	flush: { paddingInline: 0 },
	wide: { width: "100%" },
	muted: { color: "var(--text-secondary)" },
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
		transition: "transform var(--duration-standard)",
		transformOrigin: "left",
	},
	raised: { transform: "translateY(-11px) scale(.75)" },
	segments: {
		display: "grid",
		gridAutoFlow: "column",
		gridAutoColumns: "1fr",
		backgroundColor: "var(--background-tertiary)",
		borderRadius: "var(--radius-surface)",
		padding: "var(--spacing-1-5)",
		gap: "var(--spacing-1-5)",
		height: 64,
	},
	short: { height: 48 },
	segment: {
		backgroundColor: "transparent",
		fontSize: "var(--text-label-compact)",
		fontWeight: 500,
		paddingInline: "var(--spacing-3)",
	},
	selected: {
		backgroundColor: "var(--surface-elevated-high)",
		color: "var(--text-primary)",
		boxShadow: "var(--shadow-selected)",
	},
});

type ButtonProps = Omit<ComponentProps<typeof Press>, "className"> & {
	variant?: "plain" | "primary" | "primary-elevated" | "secondary" | "tertiary" | "quaternary";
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
	// Content buttons keep their own layout and transforms while sharing press feedback.
	if (variant === "plain") {
		return (
			<Press
				{...props}
				data-slot="button"
				data-plain=""
				disabled={disabled || loading}
				aria-busy={loading}
				className={clsx(stylex.props(styles.press).className, className)}
			>
				{children}
				{endIcon}
			</Press>
		);
	}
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
					interaction.base,
					styles.control,
					interaction.motion,
					interaction.focus,
					styles.button,
					styles.press,
					styles[size],
					variant === "tertiary"
						? interaction.subtle
						: styles[variant === "quaternary" ? "secondary" : variant],
					variant === "quaternary" && styles.frost,
					iconOnly && styles.iconOnly,
					frosted && styles.glass,
					disabled && interaction.disabled,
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
					<More ssr size="action" />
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
			<Close ssr size="action" />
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
				borderRadius: "var(--radius-pill)",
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
		<span {...stylex.props(interaction.base, styles.row)}>
			<label htmlFor={id}>{label}</label>
			<Track.Root
				id={id}
				data-slot="switch"
				checked={checked}
				disabled={disabled}
				readOnly={readOnly}
				onCheckedChange={onChange}
				{...stylex.props(
					styles.control,
					interaction.motion,
					interaction.focus,
					styles.track,
					checked && styles.on,
					disabled && interaction.disabled,
				)}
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
		<label {...stylex.props(interaction.base, styles.row)}>
			<Box.Root
				data-slot="checkbox"
				checked={checked}
				onCheckedChange={onChange}
				disabled={disabled}
				readOnly={readOnly}
				aria-invalid={invalid}
				className={choiceClass({ checked, invalid, disabled })}
			>
				<Box.Indicator {...indicatorProps()}>
					<Check ssr size="mark" />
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
				interaction.base,
				styles.message,
				tone === "warning" && styles.warning,
				flush && styles.flush,
			)}
		>
			<CircleAlert ssr size="inline" style={{ flexShrink: 0, marginTop: "var(--spacing-0-5)" }} />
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
	const invalid = !!error || props["aria-invalid"] === true || props["aria-invalid"] === "true";
	const [focused, setFocused] = useState(false);
	const [filled, setFilled] = useState(Boolean(props.defaultValue));

	return (
		<div data-slot="text-field" className={clsx(stylex.props(styles.wide).className, className)}>
			<label
				{...fieldProps({ invalid, disabled: props.disabled })}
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
					aria-invalid={error ? true : props["aria-invalid"]}
					aria-describedby={error ? id : props["aria-describedby"]}
					onValueChange={(value) => setFilled(!!value)}
					{...stylex.props(interaction.base, styles.input, props.disabled && styles.muted)}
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
	const surface = fieldProps({
		kind: "select",
		size,
		disabled,
		invalid: props["aria-invalid"],
		autoWidth: !!className,
	});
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
				{...surface}
				className={clsx(className, surface.className)}
			>
				<List.Value />
				<ChevronDown ssr />
			</List.Trigger>
			<List.Portal>
				<List.Positioner sideOffset={6} className="ui-positioner">
					<List.Popup {...menuProps()}>
						{options.map((option) => (
							<List.Item key={option.value} value={option.value} className={optionClass}>
								<List.ItemText>{option.label}</List.ItemText>
								<List.ItemIndicator>
									<Check size="inline" />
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
					interaction.base,
					styles.segments,
					size === "compact" && styles.lg,
					size === "small" && styles.short,
					!!error && interaction.invalid,
					props.disabled && interaction.disabled,
				)}
			>
				{options.map((option) => (
					<Radio.Root
						value={option.value}
						key={option.value}
						{...stylex.props(
							styles.control,
							interaction.motion,
							interaction.focus,
							styles.segment,
							!props.disabled && interaction.subtle,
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
