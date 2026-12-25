import { Button, OverlayCloseButton } from "@caelinsutch/ui";
import { ArrowUpRight } from "@caelinsutch/ui/icons";
import "../styles/details-dock.css";

type Item = {
	id: string;
	name: string;
	description: string;
	contribution?: string;
	url: string;
	linkLabel?: string;
};
export function DetailsDock({ items, scene = false }: { items: Array<Item>; scene?: boolean }) {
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
						{items.map(({ name, id }) => (
							<span key={id} data-project={id}>
								{name}
							</span>
						))}
					</span>
				</Button>
				<div id="work-details" inert>
					<OverlayCloseButton
						className="work-close"
						label={scene ? "Close experiment details" : "Close project details"}
					/>
					{items.map(({ id, description, contribution, name, url, linkLabel }) => (
						<div key={id} data-project={id} hidden>
							<strong className="sr-only">{name}</strong>
							<p>{description}</p>
							{contribution && <p>{contribution}</p>}
							<a
								href={url}
								target={scene ? "_self" : "_blank"}
								rel="noreferrer"
								aria-label={scene ? linkLabel : `${linkLabel ?? "Explore"} ${name}`}
							>
								{linkLabel ?? "Explore"}
								<ArrowUpRight ssr size="inline" />
							</a>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
