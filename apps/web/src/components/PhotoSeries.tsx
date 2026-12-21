import { Button } from "@caelinsutch/ui";
import { ArrowUpRight } from "@caelinsutch/ui/icons";
import light from "../assets/japan/light.webp";
import train from "../assets/japan/train.webp";
import canal from "../assets/japan/canal.webp";
import alley from "../assets/japan/alley.webp";
import temple from "../assets/japan/temple.webp";
import kitchen from "../assets/japan/kitchen.webp";

const photos = [
	{ image: light, alt: "A pedestrian crossing a shaft of sunlight in front of a slatted facade" },
	{ image: train, alt: "A passenger framed by the window of a passing red-striped train" },
	{ image: canal, alt: "Neon signs reflected in the Dōtonbori canal at night" },
	{ image: alley, alt: "A narrow lane between buildings in the afternoon sun" },
	{ image: temple, alt: "A temple beyond a green lawn, framed by trees" },
	{ image: kitchen, alt: "A chef working under warm lights behind a restaurant counter" },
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
		<section id="photographs" aria-labelledby="series-title" aria-roledescription="carousel">
			<div className="series-header site-grid">
				<h2 id="series-title">Japan</h2>
				<p>June 2025 · Fujifilm X100VI</p>
			</div>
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
						style={{ padding: 0, width: 28, minWidth: 0, height: 44, background: "transparent" }}
					>
						<span />
					</Button>
				))}
			</div>
		</section>
	);
}
