import type { ImageMetadata } from "astro";
import { Button } from "@caelinsutch/ui";
import { ArrowUpRight, Plus } from "@caelinsutch/ui/icons";
import america from "../assets/work/america.webp";
import mobile from "../assets/work/america-gov.webp";
import maps from "../assets/work/weather.webp";
import rx from "../assets/work/trumprx.webp";
import tablet from "../assets/work/tablet.webp";
import tech from "../assets/work/tech-force.webp";
import genesis from "../assets/work/genesis-mission.webp";
import food from "../assets/work/realfood.webp";
import passport from "../assets/work/passport.webp";
import summary from "../assets/work/summary.webp";
import housing from "../assets/work/hud-maps.webp";
import suggestions from "../assets/work/smart-suggestions.webp";
import tsa from "../assets/work/tsa-precheck.webp";

type Project = {
	id: string;
	name: string;
	url: string;
	description: string;
	media: Array<{ image: ImageMetadata; alt: string; clip?: string; wide?: boolean }>;
};

// IDs, labels, artwork and detail links all come from the same ordered list.
const projects: Array<Project> = [
	{
		id: "america",
		name: "America.gov",
		url: "https://america.gov/releases",
		description:
			"Ask a question, apply for a passport, or find a nearby service. A downloadable summary keeps the steps and sources from a conversation together.",
		media: [
			{ image: america, alt: "America.gov home page", wide: true },
			{ image: mobile, alt: "America.gov on a phone" },
			{ image: maps, alt: "Temperature, precipitation, and wind maps on three phones" },
			{
				image: passport,
				clip: "passport-apply",
				alt: "Applying for a passport from the first question through the photo step",
				wide: true,
			},
			{ image: housing, clip: "hud-maps", alt: "Exploring nearby HUD-assisted housing on a map" },
			{ image: tsa, alt: "An airport map showing TSA PreCheck enrollment locations" },
			{
				image: summary,
				clip: "summary",
				alt: "Downloading a summary of a conversation about starting a small business",
				wide: true,
			},
			{
				image: suggestions,
				clip: "smart-suggestions",
				alt: "Suggestions changing as someone types a question about fishing",
				wide: true,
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
];

export function Work() {
	return (
		<section className="work" aria-labelledby="work-title">
			<h2 id="work-title">Selected work</h2>
			{projects.map(({ id, name, media }) => (
				<article key={id} id={id} className="project" aria-labelledby={id + "-title"}>
					<h3 id={id + "-title"} className="sr-only">
						{name}
					</h3>
					{media.map(({ image, alt, wide, clip }) => (
						<figure key={alt} className={wide ? "wide" : undefined}>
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
									controls
								/>
							) : (
								<img
									src={image.src}
									alt={alt}
									width={image.width}
									height={image.height}
									loading="lazy"
									decoding="async"
								/>
							)}
						</figure>
					))}
				</article>
			))}
			<div className="work-dock" inert>
				<div className="work-panel">
					<Button
						className="work-toggle"
						variant="tertiary"
						aria-controls="work-details"
						aria-expanded="false"
						style={{ background: "transparent", width: "100%", padding: 0, height: 48 }}
					>
						<span className="work-labels">
							{projects.map(({ name, id }) => (
								<span key={id} data-project={id}>
									{name}
								</span>
							))}
						</span>
						<Plus ssr size={14} />
					</Button>
					<div id="work-details">
						{projects.map(({ id, description, name, url }) => (
							<div key={id} data-project={id} hidden>
								<p>{description}</p>
								<a href={url} target="_blank" rel="noreferrer">
									{url.endsWith("/releases") ? "Explore releases" : "Visit " + name}
									<ArrowUpRight ssr size={16} />
								</a>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
