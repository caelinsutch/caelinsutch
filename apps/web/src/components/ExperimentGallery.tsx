import { Button, CloseButton } from "@caelinsutch/ui";
import { ArrowUpRight } from "@caelinsutch/ui/icons";
import { experiments } from "../experiments/catalog";

export function ExperimentGallery() {
	return (
		<div className="experiment-gallery">
			{experiments.map((experiment) => {
				const { slug, title } = experiment;
				const href = "href" in experiment ? experiment.href : undefined;
				return (
					<Button
						key={slug}
						variant="tertiary"
						className="experiment-card"
						{...(href
							? {
									nativeButton: false,
									render: <a role="link" href={href} target="_blank" rel="noreferrer" />,
								}
							: {
									"aria-haspopup": "dialog" as const,
									"aria-controls": "lightbox",
									"data-experiment": slug,
								})}
						style={{
							padding: 0,
							height: "auto",
							background: "transparent",
							color: "inherit",
							borderRadius: "var(--radius-16)",
						}}
					>
						{href ? (
							<img alt="" loading="lazy" src={`/experiments/${slug}.jpg`} />
						) : (
							<video
								muted
								playsInline
								loop
								preload="none"
								aria-hidden="true"
								poster={`/experiments/${slug}.jpg`}
								src={`/experiments/${slug}.mp4`}
							/>
						)}
						<span className="experiment-title">
							{title}
							<ArrowUpRight ssr size={20} />
						</span>
					</Button>
				);
			})}
			<dialog id="lightbox" aria-labelledby="experiment-name">
				<span id="experiment-name" className="sr-only" />
				<div className="experiment-stage" data-theme="dark" />
				<canvas aria-hidden="true" />
				<span className="scene-status" role="status" />
				<CloseButton
					style={{ position: "absolute" }}
					className="lightbox-close"
					label="Close lightbox"
					frosted
				/>
			</dialog>
		</div>
	);
}
