import { Button } from "@caelinsutch/ui";
import hero from "../assets/blue-house.webp";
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
import metro from "../assets/photos/metro.webp";
import palms from "../assets/photos/palms.webp";
import boats from "../assets/photos/boats.webp";
import tower from "../assets/photos/tower.webp";
import fountain from "../assets/photos/fountain.webp";
import lane from "../assets/photos/lane.webp";
import spire from "../assets/photos/spire.webp";
import crane from "../assets/photos/crane.webp";
const photos = [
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
	{ image: lane, alt: "A bicycle lane between pale stone buildings" },
	{ image: temple, alt: "A temple beyond a green lawn, framed by trees" },
	{ image: metro, alt: "An orange train passing between two columns" },
	{ image: spire, alt: "An ornate stone tower above the trees" },
	{ image: kitchen, alt: "A chef working under warm lights behind a restaurant counter" },
	{ image: palms, alt: "Palms framing the balconies of a garden atrium" },
	{ image: crane, alt: "A cargo crane silhouetted against a deep blue sky" },
];

export function Cover() {
	return (
		<section className="cover" aria-label="Introduction">
			<div className="intro">
				<h1>Caelin Sutch</h1>
				<p>
					I build software at the <a href="https://ndstudio.gov/">National Design Studio</a> in
					Washington, DC.
				</p>
				<div className="intro-links">
					<a href="#photographs">Photographs</a>
					<a href="https://x.com/caelin_sutch">X</a>
					<a href="https://www.linkedin.com/in/caelinsutch">LinkedIn</a>
				</div>
			</div>
			<div className="hero-photo">
				<img
					src={hero.src}
					width={hero.width}
					height={hero.height}
					fetchPriority="high"
					alt="Sunlight falling across a courtyard between blue and pink walls"
				/>
			</div>
		</section>
	);
}

export function PhotoSeries() {
	return (
		<section id="photographs" aria-label="Photographs" aria-roledescription="carousel">
			<div className="filmstrip">
				<div className="photographs">
					{photos.map(({ image, alt }) => (
						<Button
							key={alt}
							variant="tertiary"
							className="slide"
							style={{
								padding: 0,
								height: "auto",
								borderRadius: "var(--radius-16)",
								background: "transparent",
							}}
						>
							<img
								src={image.src}
								width={image.width}
								height={image.height}
								alt={alt}
								draggable={false}
							/>
						</Button>
					))}
				</div>
			</div>
			<div className="pagination">
				{photos.map(({ image }, index) => (
					<Button
						key={image.src}
						variant="tertiary"
						className="dot"
						aria-label={`Show photograph ${index + 1} of ${photos.length}`}
						aria-current={index === 0 ? "true" : undefined}
						style={{
							padding: 0,
							width: "min(5.3vw, 28px)",
							minWidth: 0,
							height: 44,
							background: "transparent",
						}}
					>
						<span />
					</Button>
				))}
			</div>
		</section>
	);
}
