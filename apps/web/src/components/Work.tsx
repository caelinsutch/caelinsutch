import type { ImageMetadata } from "astro";
import { Button, OverlayCloseButton } from "@caelinsutch/ui";
import { ArrowUpRight } from "@caelinsutch/ui/icons";
import mobile from "../assets/work/america-gov.webp";
import small from "../assets/work/america-640.avif";
import medium from "../assets/work/america-780.avif";
import large from "../assets/work/america-1600.avif";
import rxPreview from "../assets/work/trumprx-780.avif";
import rx from "../assets/work/trumprx.webp";
import tabletPreview from "../assets/work/tablet-780.avif";
import tablet from "../assets/work/tablet.webp";
import techPreview from "../assets/work/tech-force-780.avif";
import tech from "../assets/work/tech-force.webp";
import genesisPreview from "../assets/work/genesis-mission-780.avif";
import genesis from "../assets/work/genesis-mission.webp";
import foodPreview from "../assets/work/realfood-780.avif";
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
export const coverSources = [small, medium, large]
	.map((asset) => asset.src + " " + asset.width + "w")
	.join(", ");
export const coverSizes = "(max-width: 767px) 90vw, min(1180px, 94vw)";

type Project = {
	id: string;
	name: string;
	url: string;
	description: string;
	linkLabel?: string;
	media: Array<{
		image: ImageMetadata;
		preview?: ImageMetadata;
		alt: string;
		clip?: string;
		wide?: boolean;
		cutouts?: Array<ImageMetadata>;
	}>;
};

// IDs, labels, artwork and detail links all come from the same ordered list.
export const projects: Array<Project> = [
	{
		id: "america",
		name: "America.gov",
		url: "https://america.gov/",
		description: "One place to get anything you need from the federal government",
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
		description: "Compare prescription prices at pharmacies in your ZIP code.",
		media: [
			{ image: rx, preview: rxPreview, alt: "TrumpRx medication search", wide: true },
			{
				image: tablet,
				preview: tabletPreview,
				alt: "Browsing medications on a tablet beside a glass of water",
				wide: true,
			},
		],
	},
	{
		id: "tech-force",
		name: "Tech Force",
		url: "https://techforce.gov/",
		description: "A two-year tour of public service for engineers building federal software.",
		media: [
			{
				image: tech,
				preview: techPreview,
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
			"A national effort to use AI to speed up research, from fusion power to new medicines.",
		media: [
			{
				image: genesis,
				preview: genesisPreview,
				alt: "The Genesis Mission homepage on a desktop display",
				wide: true,
			},
		],
	},
	{
		id: "real-food",
		name: "Real Food",
		url: "https://realfood.gov/",
		description: "The new food pyramid, explained one food group at a time.",
		media: [
			{
				image: food,
				preview: foodPreview,
				alt: "Real Food’s guide to protein, dairy, and healthy fats on a phone",
				wide: true,
			},
		],
	},
	{
		id: "lookbk",
		name: "Lookbk",
		description: "Text a photo of an outfit. Get links to the pieces in it.",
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
			<h2 id="work-title" tabIndex={-1}>
				Latest work
			</h2>
			{projects.map(({ id, name, media, description, url, linkLabel }) => (
				<article key={id} id={id} className="project" aria-labelledby={id + "-title"}>
					<h3 id={id + "-title"} className="sr-only">
						{name}
					</h3>
					<p className="sr-only" id={id + "-description"}>
						{description}
					</p>
					<a
						className="project-link"
						href={url}
						target="_blank"
						rel="noreferrer"
						aria-describedby={id + "-description"}
					>
						{linkLabel ?? "Explore"} {name} <ArrowUpRight ssr size={16} />
					</a>
					{media.map(({ image, preview, alt, wide, clip, cutouts }) => (
						<figure
							key={alt}
							className={cutouts ? "campaign" : clip ? "motion" : wide ? "wide" : "feature"}
						>
							{clip ? (
								<video
									{...{ loading: "lazy" }}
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
								<picture>
									<source
										type="image/avif"
										srcSet={image === mobile ? coverSources : preview?.src}
										media={image === mobile ? undefined : "(max-width: 767px)"}
										sizes={coverSizes}
									/>
									<img
										src={image.src}
										alt={alt}
										width={image.width}
										height={image.height}
										fetchPriority={image === mobile ? "high" : "auto"}
										loading={image === mobile ? "eager" : "lazy"}
										decoding="async"
									/>
								</picture>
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
								nativeButton={false}
								render={
									<a role="link" href={clip ? `/work/${clip}.mp4` : image.src} target="_self" />
								}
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
					size="compact"
					variant="tertiary"
					aria-controls="work-details"
					aria-expanded="false"
					style={{
						background: "transparent",
						width: "var(--pill-width)",
						padding: 0,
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
					<OverlayCloseButton className="work-close" label="Close project details" />
					{projects.map(({ id, description, name, url, linkLabel }) => (
						<div key={id} data-project={id} hidden>
							<strong className="sr-only">{name}</strong>
							<p>{description}</p>
							<a
								href={url}
								target="_blank"
								rel="noreferrer"
								aria-label={`${linkLabel ?? "Explore"} ${name}`}
							>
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
