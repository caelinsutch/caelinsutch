import { Button } from "@caelinsutch/ui";
import { ArrowUpRight, Plus } from "@caelinsutch/ui/icons";
import { experiments } from "../experiments/catalog";

export function ExperimentGallery() {
	return (
		<div className="experiment-gallery">
			{experiments.map(({ slug, title }) => (
				<Button
					key={slug}
					variant="tertiary"
					aria-haspopup="dialog"
					aria-controls="lightbox"
					data-experiment={slug}
					style={{
						padding: 0,
						height: "auto",
						background: "transparent",
						color: "inherit",
						borderRadius: "var(--radius-16)",
					}}
				>
					<video
						muted
						playsInline
						loop
						preload="none"
						aria-hidden="true"
						poster={`/experiments/${slug}.jpg`}
						src={`/experiments/${slug}.mp4`}
					/>
					<span className="experiment-title">
						{title}
						<ArrowUpRight ssr size={20} />
					</span>
				</Button>
			))}
			<dialog id="lightbox" aria-labelledby="experiment-name">
				<span id="experiment-name" className="sr-only" />
				<div className="experiment-stage" data-theme="dark" />
				<canvas aria-hidden="true" />
				<span className="scene-status" role="status" />
				<Button
					variant="secondary"
					className="lightbox-close"
					aria-label="Close lightbox"
					size="md"
					style={{ padding: 0, width: 44, position: "absolute" }}
				>
					<Plus ssr size={22} style={{ transform: "rotate(45deg)" }} />
				</Button>
			</dialog>
		</div>
	);
}
