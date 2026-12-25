import "./theme.css";
import "./fields.css";
import { create, props } from "@stylexjs/stylex";

// All field surfaces compose these states in the same order. Focus wins over
// hover. Invalid fields keep their red border and get a separate focus outline.
export const interaction = create({
	base: {
		boxSizing: "border-box",
		fontFamily: "var(--body-face)",
		fontSize: "var(--text-body-m)",
		letterSpacing: "var(--tracking-body)",
		lineHeight: "var(--leading-compact)",
		color: "var(--text-primary)",
	},
	iconAction: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
		width: "var(--button-md)",
		height: "var(--button-md)",
		padding: 0,
		borderWidth: 0,
		borderRadius: "var(--radius-pill)",
		cursor: "pointer",
		color: "var(--icon-action-color, inherit)",
		backgroundColor: {
			default: "var(--icon-action-bg, transparent)",
			":hover": "var(--icon-action-bg, var(--interactive-hover))",
			":disabled": "transparent",
		},
	},
	selected: {
		backgroundColor: "var(--interactive-primary)",
		color: "var(--interactive-on-primary)",
	},
	choice: {
		display: "grid",
		placeItems: "center",
		padding: 0,
		flexShrink: 0,
		boxSizing: "border-box",
		width: 20,
		height: 20,
		borderRadius: "var(--radius-choice)",
		borderWidth: "var(--border-width)",
		borderStyle: "solid",
		outline: "none",
		borderColor: { default: "var(--border-secondary)", ":hover": "var(--border-primary)" },
		backgroundColor: "var(--background-primary)",
		cursor: "pointer",
	},
	round: { borderRadius: "var(--radius-pill)" },
	checked: { borderColor: "transparent" },
	indicator: { display: "grid", placeItems: "center", lineHeight: 0 },
	motion: {
		transition: "var(--control-transition)",
	},
	focus: {
		outline: { default: "none", ":focus-visible": "var(--control-outline)" },
		outlineOffset: "var(--control-outline-offset)",
	},
	disabled: {
		cursor: "default",
		color: "var(--text-disabled)",
		backgroundColor: "var(--interactive-disabled)",
		boxShadow: "none",
		pointerEvents: "none",
	},
	invalid: {
		borderColor: "var(--status-error-primary)",
		boxShadow: "inset 0 0 0 var(--border-width) var(--status-error-primary)",
	},
	subtle: {
		backgroundColor: { default: "transparent", ":hover": "var(--interactive-hover)" },
	},
});

export function iconActionProps() {
	return props(interaction.iconAction, interaction.focus, interaction.motion);
}

export function choiceClass({
	checked,
	disabled,
	invalid,
	radio,
	card,
}: {
	checked: boolean;
	disabled?: boolean;
	invalid?: boolean;
	radio?: boolean;
	card?: boolean;
}) {
	return props(
		interaction.choice,
		interaction.motion,
		!card && interaction.focus,
		radio && interaction.round,
		checked && interaction.selected,
		checked && interaction.checked,
		invalid && !disabled && interaction.invalid,
		disabled && interaction.disabled,
	).className;
}
export function indicatorProps() {
	return props(interaction.indicator);
}

const fields = create({
	surface: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		position: "relative",
		textAlign: "start",
		borderRadius: "var(--radius-field)",
		borderWidth: "var(--border-width)",
		borderStyle: "solid",
		borderColor: {
			default: "var(--border-secondary)",
			":hover": "var(--border-primary)",
			":hover:focus-within": "var(--focus-ring)",
			":focus-within": "var(--focus-ring)",
		},
		boxShadow: {
			default: "none",
			":focus-within": "inset 0 0 0 var(--border-width) var(--focus-ring)",
		},
		backgroundColor: "var(--background-primary)",
		outline: "none",
		paddingInline: "var(--spacing-4)",
		minHeight: "var(--button-lg)",
		minWidth: 0,
	},
	leading: { paddingInlineStart: "var(--spacing-1)", gap: "var(--spacing-2)" },
	embedded: {
		paddingInline: "var(--spacing-3)",
		flexShrink: 0,
		backgroundColor: { default: "transparent", ":hover": "var(--background-secondary)" },
	},
	group: { paddingInline: "var(--spacing-1)" },
	select: { cursor: "pointer", minHeight: 48, gap: "var(--spacing-2)", maxWidth: "100%" },
	wide: { width: "100%" },
	small: {
		minHeight: "var(--button-md)",
		borderRadius: "var(--radius-item)",
		paddingInline: "var(--spacing-3)",
	},
	compact: {
		width: "auto",
		minHeight: "var(--button-md)",
		borderRadius: "var(--radius-pill)",
		backgroundColor: {
			default: "var(--background-tertiary)",
			":hover": "var(--background-secondary)",
		},
		borderColor: { default: "transparent", ":focus-within": "var(--focus-ring)" },
		fontWeight: 500,
		fontSize: "var(--text-label-compact)",
	},
	errorFocus: {
		outline: { default: "none", ":focus-within": "var(--control-outline)" },
		outlineOffset: "var(--control-outline-offset)",
	},
	inactive: { borderColor: "var(--border-secondary)", color: "var(--text-secondary)" },
});
type FieldOptions = {
	kind?: "input" | "group" | "select";
	size?: "md" | "sm" | "compact";
	disabled?: boolean;
	invalid?: boolean;
	autoWidth?: boolean;
	leading?: boolean;
	embedded?: boolean;
};
export function fieldProps({
	kind = "input",
	size,
	disabled,
	invalid,
	autoWidth,
	leading,
	embedded,
}: FieldOptions) {
	return {
		"data-field-surface": kind,
		"data-field-state": disabled ? "disabled" : invalid ? "invalid" : "default",
		...props(
			interaction.base,
			interaction.motion,
			fields.surface,
			kind === "group" && fields.group,
			kind === "select" && fields.select,
			!autoWidth && fields.wide,
			size === "sm" && fields.small,
			size === "compact" && fields.compact,
			leading && fields.leading,
			embedded && fields.embedded,
			invalid && !disabled && interaction.invalid,
			invalid && !disabled && fields.errorFocus,
			disabled && interaction.disabled,
			disabled && fields.inactive,
		),
	};
}

const menu = create({
	popup: {
		padding: "var(--spacing-2)",
		borderRadius: "var(--radius-field)",
		minWidth: "min(var(--anchor-width),var(--available-width))",
		maxWidth: "var(--available-width)",
		maxHeight: "min(20rem, var(--available-height))",
		overflowY: "auto",
		overscrollBehavior: "contain",
		backgroundColor: "var(--surface-elevated)",
		boxShadow: "var(--shadow-elevation-card)",
	},
	row: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		minHeight: "var(--button-md)",
		paddingInline: "var(--spacing-3)",
		gap: "var(--spacing-2)",
		borderRadius: "var(--radius-control)",
		cursor: "pointer",
		outline: "none",
	},
	command: { paddingInline: "var(--row-inset)", borderRadius: "var(--radius-item)" },
	highlight: { backgroundColor: "var(--interactive-hover)" },
});
export function menuProps() {
	return { "data-field-popup": "", ...props(interaction.base, menu.popup) };
}
export function optionClass(
	{ highlighted }: { highlighted: boolean },
	variant: "menu" | "command" = "menu",
) {
	return props(
		interaction.motion,
		menu.row,
		variant === "command" && menu.command,
		highlighted && menu.highlight,
	).className;
}
