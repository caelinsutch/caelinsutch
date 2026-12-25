import * as stylex from "@stylexjs/stylex";
import { Button, AccordionCards, AccordionCard } from "./index";
import { ChevronRight, Layers, Flower, Landscape } from "./streamline";

const styles = stylex.create({
	frame: {
		marginInline: "auto",
		width: "min(100%, 76rem)",
		paddingBlock: "clamp(var(--spacing-4), 3cqw, var(--spacing-8))",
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
		margin: 0,
		fontSize: "var(--text-body-l)",
		lineHeight: 1.5,
		color: "var(--text-secondary)",
		maxWidth: "38ch",
		textWrap: "balance",
	},
	stack: {
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		gap: "var(--spacing-6)",
	},
	center: { alignItems: "center", textAlign: "center" },
	copy: { gap: "var(--spacing-3)" },
	heroLayout: { gap: "clamp(var(--spacing-8), 5cqw, var(--spacing-12))" },
	hero: { fontSize: "var(--text-heading-l)" },
	image: {
		display: "block",
		width: "100%",
		aspectRatio: "16 / 9",
		objectFit: "cover",
		borderRadius: "var(--radius-24)",
	},
	square: { aspectRatio: "5 / 4" },
	split: {
		display: "grid",
		gridTemplateColumns: {
			default: "1fr",
			"@container (min-width: 640px)": "minmax(0, 1fr) minmax(0, 1fr)",
		},
		gap: "var(--space-banner)",
		alignItems: "center",
	},
	banner: {
		backgroundColor: "var(--background-tertiary)",
		borderRadius: "calc(var(--radius-24) + var(--space-banner))",
		padding: "var(--space-banner)",
	},
	list: {
		display: "grid",
		paddingInline: 0,
		marginBlock: 0,
		gridTemplateColumns: {
			default: "1fr",
			"@container (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
		},
		gap: "var(--spacing-8)",
	},
	step: {
		borderTop: "var(--border-width) solid var(--border-tertiary)",
		paddingTop: "var(--spacing-6)",
	},
	heading: {
		fontSize: "var(--text-heading-s)",
		fontWeight: 500,
		lineHeight: 1.1,
		letterSpacing: "var(--tracking-tight)",
	},
	narrow: { maxWidth: "52rem", display: "grid", gap: "var(--spacing-9)" },
	player: { backgroundColor: "var(--background-video)" },
});

function Action({ slug, children }: { slug: string; children: string }) {
	return (
		<Button
			nativeButton={false}
			render={<a target="_top" href={"/" + slug} />}
			endIcon={<ChevronRight ssr />}
		>
			{children}
		</Button>
	);
}

export function HeroEntry() {
	return (
		<section {...stylex.props(styles.frame, styles.stack, styles.center, styles.heroLayout)}>
			<div {...stylex.props(styles.stack, styles.center)}>
				<div {...stylex.props(styles.stack, styles.center, styles.copy)}>
					<h1 {...stylex.props(styles.display, styles.hero)}>Field Notes</h1>
					<p {...stylex.props(styles.body)}>A collection of quiet places, photographed on foot.</p>
				</div>
				<Action slug="feature-row">Explore the collection</Action>
			</div>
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
					<div {...stylex.props(styles.stack, styles.copy)}>
						<h2 {...stylex.props(styles.display)}>Field Notes in motion</h2>
						<p {...stylex.props(styles.body)}>A short film in four photographs.</p>
					</div>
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
	[Landscape, "Find a view", "Choose a spot you can return to as the light changes."],
	[Flower, "Look closer", "Photograph a detail that gives the place its character."],
	[Layers, "Make a series", "Arrange your images in the order you noticed each detail."],
] as const;

export function StepsEntry() {
	return (
		<ol {...stylex.props(styles.frame, styles.list)}>
			{steps.map(([Icon, title, description], index) => (
				<li key={title} {...stylex.props(styles.stack, styles.step)}>
					<Icon ssr size="feature" />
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
