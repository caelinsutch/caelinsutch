import * as stylex from "@stylexjs/stylex";
import { Icon } from "@iconify/react";
import layers from "@iconify-icons/streamline-flex/layers-1";
import flower from "@iconify-icons/streamline-flex/flower";
import landscape from "@iconify-icons/streamline-flex/landscape-2";
import { AccordionCards, AccordionCard } from "./index";
import { ChevronRight } from "./streamline";

const styles = stylex.create({
	frame: {
		marginInline: "auto",
		width: "min(100%, 76rem)",
		paddingInline: "clamp(16px, 4vw, 48px)",
		paddingBlock: "clamp(24px, 5vw, 72px)",
		fontFamily: "var(--body-face)",
		letterSpacing: "var(--tracking-body)",
		color: "var(--text-primary)",
	},
	display: {
		fontFamily: "var(--display-face)",
		fontWeight: "var(--weight-display)",
		fontSize: "var(--text-heading-m)",
		lineHeight: "var(--leading-display)",
		letterSpacing: "var(--tracking-display)",
		textWrap: "balance",
		margin: 0,
	},
	body: {
		fontSize: "var(--text-body-l)",
		lineHeight: 1.5,
		color: "var(--text-secondary)",
		maxWidth: "38ch",
		textWrap: "pretty",
	},
	stack: {
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		gap: 24,
	},
	center: { alignItems: "center", textAlign: "center" },
	hero: { fontSize: "var(--text-heading-l)" },
	image: {
		display: "block",
		width: "100%",
		aspectRatio: "16 / 9",
		objectFit: "cover",
		borderRadius: "var(--radius-24)",
	},
	square: { aspectRatio: "5 / 4" },
	link: {
		transition: "background-color 160ms ease-out",
		backgroundColor: {
			default: "var(--interactive-primary)",
			":hover": "var(--interactive-primary-hover)",
		},
		color: "var(--interactive-on-primary)",
		display: "inline-flex",
		alignItems: "center",
		gap: 12,
		minHeight: 52,
		paddingInline: 24,
		borderRadius: 40,
		fontWeight: 500,
		textDecoration: "none",
	},
	split: {
		display: "grid",
		gridTemplateColumns: {
			default: "1fr",
			"@media (min-width: 720px)": "1fr 1fr",
		},
		gap: "clamp(32px, 6vw, 88px)",
		alignItems: "center",
	},
	banner: {
		backgroundColor: "var(--background-tertiary)",
		borderRadius: "calc(var(--radius-24) + clamp(24px, 5cqw, 64px))",
		padding: "clamp(24px, 5cqw, 64px)",
	},
	list: {
		display: "grid",
		gridTemplateColumns: {
			default: "1fr",
			"@media (min-width: 720px)": "repeat(3, 1fr)",
		},
		gap: 32,
	},
	step: { borderTop: "1px solid var(--border-tertiary)", paddingTop: 24 },
	heading: {
		fontSize: "var(--text-heading-s)",
		fontWeight: 500,
		lineHeight: 1.1,
		letterSpacing: "var(--tracking-tight)",
	},
	narrow: { maxWidth: "52rem", display: "grid", gap: 36 },
	player: { backgroundColor: "var(--background-video)" },
});

function Action({ slug, children }: { slug: string; children: string }) {
	return (
		<a {...stylex.props(styles.link)} target="_top" href={"/" + slug}>
			{children}
			<ChevronRight size={14} />
		</a>
	);
}

export function HeroEntry() {
	return (
		<section {...stylex.props(styles.frame, styles.stack, styles.center)}>
			<h1 {...stylex.props(styles.display, styles.hero)}>Field Notes</h1>
			<p {...stylex.props(styles.body)}>A collection of quiet places, photographed on foot.</p>
			<Action slug="feature-row">Explore the collection</Action>
			<img
				{...stylex.props(styles.image)}
				src="/river.webp"
				alt="Autumn trees reflected in a river beneath misty hills"
			/>
		</section>
	);
}

export function FeatureEntry() {
	return (
		<section {...stylex.props(styles.frame, styles.split)}>
			<img
				{...stylex.props(styles.image, styles.square)}
				src="/rapids.webp"
				alt="A river flowing over rocks through a forest"
			/>
			<div {...stylex.props(styles.stack)}>
				<h2 {...stylex.props(styles.display)}>Along the river</h2>
				<p {...stylex.props(styles.body)}>
					Follow the water from a still bend in the forest to the first stretch of whitewater.
				</p>
				<Action slug="about-video">Watch the film</Action>
			</div>
		</section>
	);
}

export function BannerEntry() {
	return (
		<div {...stylex.props(styles.frame)}>
			<section {...stylex.props(styles.split, styles.banner)}>
				<div {...stylex.props(styles.stack)}>
					<h2 {...stylex.props(styles.display)}>Field Notes in motion</h2>
					<p {...stylex.props(styles.body)}>A short film in four photographs.</p>
					<Action slug="about-video">Watch now</Action>
				</div>
				<img
					{...stylex.props(styles.image, styles.square)}
					src="/river.webp"
					alt="Misty forest and river"
				/>
			</section>
		</div>
	);
}

const questions = [
	[
		"What is Field Notes?",
		"A series of landscape photographs organized around the paths people take through nature.",
	],
	[
		"How long is the film?",
		"The film runs for twelve seconds. Each photograph stays on screen for three seconds.",
	],
	[
		"Does the film have sound?",
		"The film is silent. Use the playback controls to pause on any photograph.",
	],
	[
		"Can I watch it full screen?",
		"Use the full screen control in the video player if your browser supports it.",
	],
];

export function FaqEntry() {
	return (
		<section {...stylex.props(styles.frame, styles.narrow)}>
			<h2 {...stylex.props(styles.display)}>Frequently asked questions</h2>
			<AccordionCards>
				{questions.map(([title, body]) => (
					<AccordionCard key={title} value={title} title={title}>
						{body}
					</AccordionCard>
				))}
			</AccordionCards>
		</section>
	);
}

const steps = [
	[landscape, "Find a view", "Choose a spot you can return to as the light changes."],
	[flower, "Look closer", "Photograph a detail that gives the place its character."],
	[layers, "Make a series", "Arrange your images in the order you noticed each detail."],
] as const;

export function StepsEntry() {
	return (
		<ol {...stylex.props(styles.frame, styles.list)}>
			{steps.map(([icon, title, description], index) => (
				<li key={title} {...stylex.props(styles.stack, styles.step)}>
					<Icon ssr icon={icon} width={40} height={40} aria-hidden />
					<h3 {...stylex.props(styles.heading)}>
						{index + 1}. {title}
					</h3>
					<p {...stylex.props(styles.body)}>{description}</p>
				</li>
			))}
		</ol>
	);
}

export function VideoEntry() {
	return (
		<figure {...stylex.props(styles.frame)}>
			<video
				controls
				playsInline
				preload="metadata"
				aria-label="Field Notes, a silent series of river, desert and cave photographs"
				poster="/river.webp"
				src="/field-notes.mp4"
				{...stylex.props(styles.image, styles.player)}
			/>
		</figure>
	);
}

export function SectionIntro() {
	return (
		<div className="playground">
			<div {...stylex.props(styles.stack, styles.center)}>
				<h2 {...stylex.props(styles.display)}>Explore the collection.</h2>
				<Action slug="icons">Browse icons</Action>
			</div>
		</div>
	);
}
