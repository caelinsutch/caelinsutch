import { Button } from "@caelinsutch/ui";
import { ArrowUpRight } from "@caelinsutch/ui/icons";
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
const photos = [
	{ image: light, alt: "A pedestrian crossing a shaft of sunlight in front of a slatted facade" },
	{ image: courtyard, alt: "A sunlit path between cobalt blue courtyard walls" },
	{ image: train, alt: "A passenger framed by the window of a passing red-striped train" },
	{ image: snow, alt: "A lone umbrella under snow-covered trees" },
	{ image: canal, alt: "Neon signs reflected in the Dōtonbori canal at night" },
	{ image: clock, alt: "An ornate clock beneath the vaulted glass ceiling of a museum" },
	{ image: alley, alt: "A narrow lane between buildings in the afternoon sun" },
	{ image: bay, alt: "The Bay Bridge crossing blue water" },
	{ image: temple, alt: "A temple beyond a green lawn, framed by trees" },
	{ image: metro, alt: "An orange train passing between two columns" },
	{ image: kitchen, alt: "A chef working under warm lights behind a restaurant counter" },
	{ image: palms, alt: "Palms framing the balconies of a garden atrium" },
];

export function Cover() {
	return (
		<section className="cover site-grid" aria-label="Introduction">
			<h1 className="caelin-wordmark" aria-label="Caelin Sutch">
				Caelin
			</h1>
			<p>
				Building software at the <a href="https://ndstudio.gov/">National Design Studio</a>.
			</p>
			<nav className="cover-nav" aria-label="Explore">
				<a href="#photographs">
					Photographs
					<ArrowUpRight ssr size={40} />
				</a>
				<a href="/blog">
					Notes
					<ArrowUpRight ssr size={40} />
				</a>
				<a href="/about">
					About
					<ArrowUpRight ssr size={40} />
				</a>
			</nav>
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
							width: "clamp(24px, 8vw, 28px)",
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
