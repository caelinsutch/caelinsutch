import type { ImageMetadata } from "astro";
import { Button } from "@caelinsutch/ui";
import { ArrowUpRight, Plus } from "@caelinsutch/ui/icons";
import mobile from "../assets/work/america-gov.webp";
import rx from "../assets/work/trumprx.webp";
import tablet from "../assets/work/tablet.webp";
import tech from "../assets/work/tech-force.webp";
import genesis from "../assets/work/genesis-mission.webp";
import food from "../assets/work/realfood.webp";
import yosemite from "../assets/work/yosemite.webp";
import passport from "../assets/work/passport.webp";
import summary from "../assets/work/summary.webp";
import suggestions from "../assets/work/smart-suggestions.webp";

import phone from "../assets/work/lookbk/iphone.webp";
import topLeft from "../assets/work/lookbk/topLeft.webp";
import topRight from "../assets/work/lookbk/topRight.webp";
import bottomLeft from "../assets/work/lookbk/bottomLeft.webp";
import bottomRight from "../assets/work/lookbk/bottomRight.webp";

type Project = {
	id: string;
	name: string;
	url: string;
	description: string;
	linkLabel?: string;
	media: Array<{
		image: ImageMetadata;
		alt: string;
		clip?: string;
		wide?: boolean;
		cutouts?: Array<ImageMetadata>;
	}>;
};

// IDs, labels, artwork and detail links all come from the same ordered list.
const projects: Array<Project> = [
	{
		id: "america",
		name: "America.gov",
		url: "https://america.gov/",
		description:
			"America.gov helps people find answers from federal agencies, apply for a passport, and save a summary of their next steps.",
		media: [
			{ image: mobile, alt: "America.gov on a phone" },
			{
				image: passport,
				clip: "passport-apply",
				alt: "Applying for a passport from the first question through the photo step",
			},
			{
				image: summary,
				clip: "summary",
				alt: "Downloading a summary of a conversation about starting a small business",
			},
			{
				image: suggestions,
				clip: "smart-suggestions",
				alt: "Suggestions changing as someone types a question about fishing",
			},
			{
				image: yosemite,
				clip: "yosemite",
				alt: "Opening a gallery of Yosemite photos in an answer about booking a campsite",
			},
		],
	},
	{
		id: "rx",
		name: "TrumpRx",
		url: "https://trumprx.gov/",
		description: "Search for a prescription by name and enter a ZIP code to compare local prices.",
		media: [
			{ image: rx, alt: "TrumpRx medication search", wide: true },
			{
				image: tablet,
				alt: "Browsing medications on a tablet beside a glass of water",
				wide: true,
			},
		],
	},
	{
		id: "tech-force",
		name: "Tech Force",
		url: "https://techforce.gov/",
		description:
			"A two-year program that brings engineers into federal agencies to work on public technology.",
		media: [
			{
				image: tech,
				alt: "Tech Force recruitment site on a phone against a red background",
				wide: true,
			},
		],
	},
	{
		id: "genesis",
		name: "Genesis Mission",
		url: "https://genesis.energy.gov/",
		description:
			"The Department of Energy connects national laboratories, scientific datasets, and computing resources to accelerate research with AI.",
		media: [
			{ image: genesis, alt: "The Genesis Mission homepage on a desktop display", wide: true },
		],
	},
	{
		id: "real-food",
		name: "Real Food",
		url: "https://realfood.gov/",
		description:
			"A visual guide to the Dietary Guidelines for Americans, organized around food groups and everyday meals.",
		media: [
			{
				image: food,
				alt: "Real Food’s guide to protein, dairy, and healthy fats on a phone",
				wide: true,
			},
		],
	},
	{
		id: "lookbk",
		name: "Lookbk",
		description:
			"We built personal shopping agents for fashion creators. Fans could text a photo of an outfit and get links to the pieces or similar finds.",
		url: "https://web.archive.org/web/20250714121428/https://www.lookbk.com/",
		linkLabel: "View archive",
		media: [
			{
				image: phone,
				alt: "A Lookbk text conversation turns an outfit photo into a shopping link for a similar corset.",
				cutouts: [topLeft, topRight, bottomLeft, bottomRight],
			},
		],
	},
];

export function Work() {
	return (
		<section className="work" aria-labelledby="work-title">
			<h2 id="work-title">Latest work</h2>
			{projects.map(({ id, name, media }) => (
				<article key={id} id={id} className="project" aria-labelledby={id + "-title"}>
					<h3 id={id + "-title"} className="sr-only">
						{name}
					</h3>
					{media.map(({ image, alt, wide, clip, cutouts }) => (
						<figure
							key={alt}
							className={cutouts ? "campaign" : clip ? "motion" : wide ? "wide" : "feature"}
						>
							{clip ? (
								<video
									src={`/work/${clip}.mp4`}
									poster={image.src}
									aria-label={alt}
									width="1920"
									height="1280"
									preload="none"
									muted
									playsInline
									loop
								/>
							) : cutouts ? (
								<picture>
									<img
										src={image.src}
										alt={alt}
										width={image.width}
										height={image.height}
										loading="lazy"
										decoding="async"
									/>
								</picture>
							) : (
								<img
									src={image.src}
									alt={alt}
									width={image.width}
									height={image.height}
									loading={image === mobile ? "eager" : "lazy"}
									decoding="async"
								/>
							)}
							{cutouts?.map((art) => (
								<img
									key={art.src}
									src={art.src}
									alt=""
									width={art.width}
									height={art.height}
									loading="lazy"
									decoding="async"
								/>
							))}
							<Button
								variant="tertiary"
								className="zoom"
								aria-label={`Enlarge ${alt}`}
								aria-haspopup="dialog"
								aria-controls="lightbox"
								style={{
									position: "absolute",
									inset: 0,
									width: "100%",
									height: "100%",
									background: "transparent",
									borderRadius: "inherit",
									cursor: "zoom-in",
									outlineOffset: -4,
								}}
							/>
						</figure>
					))}
				</article>
			))}
		</section>
	);
}
export function WorkDock() {
	return (
		<div className="work-dock" inert>
			<div className="work-panel">
				<Button
					className="work-toggle"
					variant="tertiary"
					aria-controls="work-details"
					aria-expanded="false"
					style={{
						background: "transparent",
						width: "var(--pill-width)",
						padding: 0,
						height: 48,
						position: "absolute",
					}}
				>
					<span className="work-labels">
						{projects.map(({ name, id }) => (
							<span key={id} data-project={id}>
								{name}
							</span>
						))}
					</span>
				</Button>
				<div id="work-details" inert>
					<Button
						variant="tertiary"
						className="work-close"
						aria-label="Close project details"
						style={{
							position: "absolute",
							right: 12,
							top: 12,
							padding: 0,
							width: 40,
							minWidth: 0,
							height: 40,
							borderRadius: "var(--radius-full)",
						}}
					>
						<Plus ssr size={15} style={{ transform: "rotate(45deg)" }} />
					</Button>
					{projects.map(({ id, description, name, url, linkLabel }) => (
						<div key={id} data-project={id} hidden>
							<strong className="sr-only">{name}</strong>
							<p>{description}</p>
							<a href={url} target="_blank" rel="noreferrer">
								{linkLabel ?? "Explore"}
								<ArrowUpRight ssr size={16} />
							</a>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
