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
					aria-controls="experiment-viewer"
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
			<dialog id="experiment-viewer" aria-labelledby="experiment-name" data-theme="dark">
				<div className="experiment-stage">
					<div className="experiment-bar">
						<span id="experiment-name" />
						<Button
							variant="tertiary"
							aria-label="Close experiment"
							size="md"
							style={{ padding: 0, width: 44, background: "transparent", color: "inherit" }}
						>
							<Plus ssr size={23} style={{ transform: "rotate(45deg)" }} />
						</Button>
					</div>
				</div>
				<canvas aria-hidden="true" />
			</dialog>
		</div>
	);
}
