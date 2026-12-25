import { profile } from "../profile";
import { SocialLinks } from "./SocialLinks";
import { Button } from "@caelinsutch/ui";
import light from "../assets/photos/light.webp";
import train from "../assets/photos/train.webp";
import canal from "../assets/photos/canal.webp";
import alley from "../assets/photos/alley.webp";
import temple from "../assets/photos/temple.webp";
import kitchen from "../assets/photos/kitchen.webp";

import courtyard from "../assets/photos/courtyard.webp";
import snow from "../assets/photos/snow.webp";
import clock from "../assets/photos/clock.webp";
import bay from "../assets/photos/bay.webp";
import palms from "../assets/photos/palms.webp";
import boats from "../assets/photos/boats.webp";
import tower from "../assets/photos/tower.webp";
import fountain from "../assets/photos/fountain.webp";
import spire from "../assets/photos/spire.webp";
import crane from "../assets/photos/crane.webp";
import eiffel from "../assets/photos/eiffel.webp";
import arcades from "../assets/photos/arcades.webp";
import skywalk from "../assets/photos/skywalk.webp";
import mirrors from "../assets/photos/mirrors.webp";
import platforms from "../assets/photos/platforms.webp";

const photos = [
	{ image: eiffel, alt: "The Eiffel Tower framed by sunlit leaves and a lattice fence" },
	{ image: arcades, alt: "Ornate arches and glowing lamps beneath a patterned glass roof" },
	{ image: skywalk, alt: "Glass walkways crossing a sunlit atrium beneath white steel ribs" },
	{ image: mirrors, alt: "Polished silver sculptures reflected in mirrored walls above moss" },
	{ image: platforms, alt: "Trains at covered platforms beneath a steel footbridge" },
	{ image: light, alt: "A pedestrian crossing a shaft of sunlight in front of a slatted facade" },
	{ image: courtyard, alt: "A sunlit path between cobalt blue courtyard walls" },
	{ image: tower, alt: "A skyscraper rising into a gray sky" },
	{ image: train, alt: "A passenger framed by the window of a passing red-striped train" },
	{ image: boats, alt: "Brightly painted boats moored beside a canal" },
	{ image: snow, alt: "A lone umbrella under snow-covered trees" },
	{ image: canal, alt: "Neon signs reflected in the Dōtonbori canal at night" },
	{ image: fountain, alt: "Water falling from a concrete canopy into a courtyard" },
	{ image: clock, alt: "An ornate clock beneath the vaulted glass ceiling of a museum" },
	{ image: alley, alt: "A narrow lane between buildings in the afternoon sun" },
	{ image: bay, alt: "The Bay Bridge crossing blue water" },
	{ image: temple, alt: "A temple beyond a green lawn, framed by trees" },
	{ image: spire, alt: "An ornate stone tower above the trees" },
	{ image: kitchen, alt: "A chef working under warm lights behind a restaurant counter" },
	{ image: palms, alt: "Palms framing the balconies of a garden atrium" },
	{ image: crane, alt: "A cargo crane silhouetted against a deep blue sky" },
];

export function Introduction() {
	return (
		<section className="intro" aria-label="Introduction">
			<div className="identity">
				<canvas className="gilded-mark" width="192" height="192" aria-hidden="true" />
				<h1>
					<a href="/about/" target="_self" rel="author">
						{profile.name}
					</a>
				</h1>
			</div>
			<p>
				{profile.intro}
				<br />
				<a target="_blank" rel="noreferrer" href={profile.organizationUrl}>
					{profile.organization}
					<svg
						data-artwork="logo"
						aria-hidden="true"
						fill="none"
						viewBox="0 0 35 24"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path d="M34.9375 5.75488H16.4414V0H34.9375V5.75488Z" fill="currentColor"></path>
						<path d="M34.9375 14.7969H0V9.04297H34.9375V14.7969Z" fill="currentColor"></path>
						<path d="M34.9375 24H0V18.2461H34.9375V24Z" fill="currentColor"></path>
					</svg>
				</a>
				<br />
				{profile.location}
			</p>
			<SocialLinks />
		</section>
	);
}
export function PhotoSeries() {
	return (
		<section id="photographs" aria-label="Photographs" aria-roledescription="carousel">
			<span className="sr-only" id="photo-keys">
				Press Enter to open the photograph.
			</span>
			<div className="filmstrip">
				<div className="photographs">
					{photos.map(({ image, alt }, index) => (
						<Button
							key={alt}
							variant="tertiary"
							className="slide"
							aria-label={alt + ", " + (index + 1) + " of " + photos.length}
							aria-describedby="photo-keys"
							nativeButton={false}
							render={<a role="link" href={image.src} target="_self" />}
							style={{
								padding: 0,
								height: "calc(var(--slide-width) * 1.5)",
								borderRadius: "var(--radius-16)",
								background: "transparent",
							}}
						>
							<img
								src={image.src}
								loading="lazy"
								decoding="async"
								width={image.width}
								height={image.height}
								alt={alt}
								draggable={false}
							/>
						</Button>
					))}
				</div>
			</div>
		</section>
	);
}
