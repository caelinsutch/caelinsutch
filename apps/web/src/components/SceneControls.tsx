import { Button } from "@caelinsutch/ui";
import {
	Wind,
	Cloud,
	Rain,
	Storm,
	Camera,
	Fullscreen,
	Cycle,
	Play,
	Pause,
} from "@caelinsutch/ui/icons";

const weather = [
	{ title: "Clouds", Icon: Cloud },
	{ title: "Rain", Icon: Rain },
	{ title: "Storm", Icon: Storm },
];

export function SceneControls({ leaves }: { leaves: boolean }) {
	if (leaves) {
		return (
			<>
				<nav aria-label="Season">
					{["Spring", "Summer", "Autumn", "Winter"].map((title) => (
						<Button key={title} size="compact" variant="tertiary">
							{title}
						</Button>
					))}
					<Button iconOnly size="compact" variant="tertiary" aria-label="Gust" title="Gust (Space)">
						<Wind ssr />
					</Button>
				</nav>
				<pre role="status" />
			</>
		);
	}
	return (
		<>
			<header>
				<Button
					iconOnly
					size="compact"
					variant="secondary"
					frosted
					id="cycle"
					title="Automatic cycle"
				>
					<Cycle ssr />
				</Button>
				<Button
					iconOnly
					size="compact"
					variant="secondary"
					frosted
					id="capture"
					title="Save screenshot"
				>
					<Camera ssr />
				</Button>
				<Button iconOnly size="compact" variant="secondary" frosted id="full" title="Full screen">
					<Fullscreen ssr />
				</Button>
			</header>
			<aside>
				<nav aria-label="Weather">
					{weather.map(({ title, Icon }) => (
						<Button key={title} title={title} size="compact" variant="tertiary">
							<Icon ssr />
							<span>{title}</span>
						</Button>
					))}
				</nav>
				<Button iconOnly size="compact" variant="secondary" frosted id="play" title="Pause">
					<Play ssr />
					<Pause ssr />
				</Button>
			</aside>
		</>
	);
}
