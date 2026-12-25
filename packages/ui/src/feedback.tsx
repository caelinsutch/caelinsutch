import * as stylex from "@stylexjs/stylex";
import { Accordion } from "@base-ui/react/accordion";
import { Tooltip as Tip } from "@base-ui/react/tooltip";
import { Button } from "@base-ui/react/button";
import {
	CircleCheck,
	CircleAlert,
	TriangleAlert,
	Info,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
} from "./streamline";
import { clsx } from "clsx";
import type { ReactElement, ReactNode, ComponentProps } from "react";

export type Tone = "neutral" | "success" | "warning" | "destructive";

export type BadgeTone = Tone | "info";

export type BadgeVariant = "primary" | "secondary" | "tertiary";

const icons = {
	neutral: Info,
	success: CircleCheck,
	destructive: CircleAlert,
	warning: TriangleAlert,
};

const styles = stylex.create({
	base: {
		fontFamily: "var(--body-face)",
		fontSize: "var(--text-body-m)",
		color: "var(--text-primary)",
		letterSpacing: "var(--tracking-body)",
		lineHeight: "var(--leading-compact)",
	},
	row: { display: "flex", alignItems: "center", gap: 12 },
	badge: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		boxSizing: "border-box",
		minHeight: 28,
		paddingBlock: 4,
		paddingInline: 12,
		borderRadius: 8,
		fontWeight: 500,
		fontSize: "var(--text-label-s)",
		gap: 4,
		whiteSpace: "nowrap",
	},
	icon: { width: 28, height: 28, paddingInline: 0 },
	wrap: { whiteSpace: "normal" },
	primary: {
		color: "var(--interactive-on-primary)",
		backgroundColor: "var(--interactive-primary)",
	},
	secondary: { backgroundColor: "var(--background-tertiary)" },
	tertiary: { boxShadow: "inset 0 0 0 1px var(--border-tertiary)" },
	neutral: { backgroundColor: "var(--background-tertiary)" },
	success: {
		color: "var(--status-success-primary)",
		backgroundColor: "var(--status-success-background)",
	},
	destructive: {
		color: "var(--status-error-primary)",
		backgroundColor: "var(--status-error-background)",
	},
	warning: {
		color: "var(--status-warning-primary)",
		backgroundColor: "var(--status-warning-background)",
	},
	info: {
		color: "var(--status-info-primary)",
		backgroundColor: "var(--status-info-background)",
	},
	callout: { paddingBlock: 16, paddingInline: 22, borderRadius: 32 },
	tooltip: {
		backgroundColor: "var(--text-primary)",
		color: "var(--text-primary-invert)",
		paddingBlock: 6,
		paddingInline: 12,
		borderRadius: 10,
		fontSize: "var(--text-label-compact)",
		maxWidth: 280,
	},
	long: { padding: 16, borderRadius: 16 },
	stack: { display: "flex", flexDirection: "column", gap: 12 },
	card: {
		transition: "box-shadow 160ms ease-out",
		borderRadius: 24,
		boxShadow: {
			default: "inset 0 0 0 1px var(--border-tertiary)",
			":hover": "inset 0 0 0 1px var(--border-primary)",
		},
		backgroundColor: "var(--background-primary)",
	},
	trigger: {
		width: "100%",
		justifyContent: "space-between",
		minHeight: 64,
		textAlign: "start",
		fontWeight: 500,
		cursor: "pointer",
		backgroundColor: "transparent",
		borderWidth: 0,
		paddingInline: 20,
		paddingBlock: 16,
		borderRadius: 24,
	},
	panel: {
		paddingInline: 20,
		paddingBottom: 20,
		color: "var(--text-secondary)",
	},
	page: {
		transition: "color 160ms ease-out,background-color 160ms ease-out",
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		width: "clamp(24px, 9cqw, var(--button-sm))",
		height: "clamp(24px, 9cqw, var(--button-sm))",
		borderRadius: "var(--radius-full)",
		cursor: "pointer",
		backgroundColor: {
			default: "transparent",
			":hover": "var(--interactive-hover)",
		},
		color: "inherit",
		borderWidth: 0,
	},
	current: {
		backgroundColor: "var(--interactive-primary)",
		color: "var(--interactive-on-primary)",
	},
	disabled: { color: "var(--text-disabled)", cursor: "default" },
	pages: {
		maxWidth: "100%",
		whiteSpace: "nowrap",
		gap: "clamp(2px, 1cqw, 4px)",
		fontSize: "var(--text-label-compact)",
	},
	summary: { marginInlineEnd: "auto" },
	tracker: { width: "100%", listStyle: "none", padding: 0, margin: 0 },
	step: { flex: 1, fontSize: "var(--text-label-compact)" },
	bar: {
		height: 4,
		borderRadius: 4,
		overflow: "hidden",
		backgroundColor: "var(--border-tertiary)",
	},
	fill: {
		display: "block",
		height: "100%",
		backgroundColor: "var(--interactive-primary)",
		transformOrigin: "left",
		transition: "transform .3s var(--ease-out-quint)",
	},
	compact: { backgroundColor: "var(--text-primary)" },
	muted: { color: "var(--text-secondary)" },
});

export function Badge({
	children,
	status,
	tone,
	variant = "primary",
	iconOnly,
	wrap,
}: {
	children: ReactNode;
	status?: Tone;
	tone?: BadgeTone;
	variant?: BadgeVariant;
	iconOnly?: boolean;
	wrap?: boolean;
}) {
	const Icon = status && icons[status];

	return (
		<span
			data-slot="badge"
			{...stylex.props(
				styles.base,
				styles.badge,
				styles[status ?? tone ?? variant],
				wrap && styles.wrap,
				iconOnly && styles.icon,
			)}
		>
			{Icon && <Icon ssr size={14} />}
			{children}
		</span>
	);
}

export function Callout({ children, tone }: { children: ReactNode; tone: Tone }) {
	const Icon = icons[tone];

	return (
		<div
			data-slot="callout"
			{...stylex.props(styles.base, styles.row, styles.callout, styles[tone])}
		>
			<Icon ssr size={24} style={{ flexShrink: 0 }} />
			{children}
		</div>
	);
}

export function Tooltip({
	children,
	label,
	size,
	side = "top",
	open,
}: {
	children: ReactElement;
	label: ReactNode;
	size?: "text";
	side?: "top" | "bottom" | "left" | "right";
	open?: boolean;
}) {
	return (
		<Tip.Root open={open}>
			<Tip.Trigger render={children} />
			<Tip.Portal>
				<Tip.Positioner side={side} sideOffset={8}>
					<Tip.Popup
						data-slot="tooltip"
						{...stylex.props(styles.base, styles.tooltip, size === "text" && styles.long)}
					>
						{label}
					</Tip.Popup>
				</Tip.Positioner>
			</Tip.Portal>
		</Tip.Root>
	);
}

export function AccordionCards({ className, ...props }: ComponentProps<typeof Accordion.Root>) {
	return (
		<Accordion.Root
			{...props}
			className={clsx(stylex.props(styles.base, styles.stack).className, className)}
		/>
	);
}

export function AccordionCard({
	value,
	title,
	children,
}: {
	value: string;
	title: ReactNode;
	children: ReactNode;
}) {
	return (
		<Accordion.Item data-slot="accordion-card" value={value} {...stylex.props(styles.card)}>
			<Accordion.Header style={{ margin: 0 }}>
				<Accordion.Trigger {...stylex.props(styles.base, styles.row, styles.trigger)}>
					{title}
					<ChevronDown ssr size={18} style={{ flexShrink: 0 }} />
				</Accordion.Trigger>
			</Accordion.Header>
			<Accordion.Panel data-slot="accordion-panel">
				<div {...stylex.props(styles.panel)}>{children}</div>
			</Accordion.Panel>
		</Accordion.Item>
	);
}

export function Pagination({
	page,
	pageCount,
	label,
	onPageChange,
	summary,
	previousLabel = "Previous page",
	nextLabel = "Next page",
	className,
}: {
	page: number;
	pageCount: number;
	label: string;
	onPageChange: (page: number) => void;
	summary?: ReactNode;
	previousLabel?: string;
	nextLabel?: string;
	className?: string;
}) {
	const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
		(number) =>
			number === 1 ||
			number === pageCount ||
			Math.abs(number - page) <= 1 ||
			(number <= 4 && page <= 3) ||
			(number > pageCount - 4 && page >= pageCount - 2),
	);

	return (
		<nav
			data-slot="pagination"
			aria-label={label}
			className={clsx(className, stylex.props(styles.base, styles.row, styles.pages).className)}
		>
			{summary && <span {...stylex.props(styles.summary)}>{summary}</span>}
			<Button
				aria-label={previousLabel}
				disabled={page === 1}
				onClick={() => onPageChange(page - 1)}
				{...stylex.props(styles.page, page === 1 && styles.disabled)}
			>
				<ChevronLeft size={18} />
			</Button>
			{!summary &&
				pages.map((number, index) => (
					<span key={number}>
						{number - pages[index - 1] > 1 && "…"}
						<Button
							aria-label={"Page " + number}
							aria-current={page === number ? "page" : undefined}
							onClick={() => onPageChange(number)}
							{...stylex.props(styles.page, page === number && styles.current)}
						>
							{number}
						</Button>
					</span>
				))}
			<Button
				aria-label={nextLabel}
				disabled={page === pageCount}
				onClick={() => onPageChange(page + 1)}
				{...stylex.props(styles.page, page === pageCount && styles.disabled)}
			>
				<ChevronRight size={18} />
			</Button>
		</nav>
	);
}

export function StatusTracker({
	label,
	steps,
	currentStep,
	variant,
}: {
	label: string;
	steps: ReadonlyArray<{ label: string }>;
	currentStep: number;
	variant?: "compact" | "default";
}) {
	const compact = variant === "compact";

	return (
		<ol
			data-slot="status-tracker"
			aria-label={label}
			{...stylex.props(styles.base, styles.row, styles.tracker, compact && styles.pages)}
		>
			{steps.map((step, index) => (
				<li
					key={index}
					aria-label={step.label + (index < currentStep ? ", complete" : "")}
					aria-current={index === currentStep ? "step" : undefined}
					{...stylex.props(styles.stack, styles.step, index > currentStep && styles.muted)}
				>
					<span {...stylex.props(styles.bar)}>
						<span
							{...stylex.props(styles.fill, compact && styles.compact)}
							style={{
								transform:
									"scaleX(" + (index < currentStep ? 1 : index === currentStep ? 0.5 : 0) + ")",
							}}
						/>
					</span>
					{!compact && step.label}
				</li>
			))}
		</ol>
	);
}
