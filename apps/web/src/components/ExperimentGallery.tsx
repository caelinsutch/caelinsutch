import { Button, OverlayCloseButton } from "@caelinsutch/ui";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "@caelinsutch/ui/icons";
import { experiments } from "../experiments/catalog";

export function ExperimentGallery() {
	return (
		<div className="experiment-gallery">
			{experiments.map((experiment) => {
				const { slug, title } = experiment;
				const download = "download" in experiment ? experiment.download : undefined;
				const href = "href" in experiment ? experiment.href : undefined;
				return (
					<Button
						key={slug}
						aria-label={download ? title + " — Download for Mac" : title}
						variant="tertiary"
						className="experiment-card"
						{...(href
							? {
									nativeButton: false,
									render: download ? (
										<a
											role="link"
											href={href}
											download={download}
											title="Apple silicon MacBook · macOS 13 or later"
										/>
									) : (
										<a role="link" href={href} target="_blank" rel="noreferrer" />
									),
								}
							: {
									nativeButton: false,
									render: <a role="link" href={`/experiments/${slug}/`} target="_self" />,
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
						{"preview" in experiment && experiment.preview === "image" ? (
							<img alt="" loading="lazy" src={`/experiments/${slug}.jpg`} />
						) : (
							<video
								{...{ loading: "lazy" }}
								muted
								playsInline
								loop
								preload="none"
								aria-hidden="true"
								poster={`/experiments/${slug}.jpg`}
								src={`/experiments/${slug}.mp4`}
							/>
						)}
						{href && (
							<span className="experiment-badge" aria-hidden="true">
								{download ? (
									<>
										Download for Mac <ArrowDown ssr size="inline" />
									</>
								) : (
									<ArrowUpRight ssr size="inline" />
								)}
							</span>
						)}
					</Button>
				);
			})}
			<dialog id="lightbox" aria-labelledby="experiment-name">
				<span id="experiment-name" className="sr-only" />
				<div className="experiment-stage" data-theme="dark" />
				<canvas aria-hidden="true" />
				<span className="scene-status" role="status" />
				<OverlayCloseButton className="lightbox-close" label="Close lightbox" />
				<a className="view-project" popover="manual" target="_blank" rel="noreferrer">
					View project <ArrowLeft ssr size="inline" />
				</a>
			</dialog>
		</div>
	);
}
