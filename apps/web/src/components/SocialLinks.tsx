import { profiles } from "../profile";
import { Button } from "@caelinsutch/ui";
import { LinkedIn, XLogo } from "@caelinsutch/ui/icons";

export function SocialLinks({ plain = false }: { plain?: boolean } = {}) {
	return (
		<div className="social">
			{[
				{
					name: "LinkedIn",
					href: profiles.LinkedIn,
					icon: <LinkedIn ssr size="action" />,
				},
				{ name: "X", href: profiles.X, icon: <XLogo ssr size="action" /> },
			].map(({ name, href, icon }) => (
				<Button
					key={name}
					nativeButton={false}
					variant={plain ? "tertiary" : "secondary"}
					style={plain ? { background: "transparent" } : undefined}
					iconOnly
					size="md"
					aria-label={name}
					render={<a role="link" href={href} target="_blank" rel="noreferrer" />}
				>
					{icon}
				</Button>
			))}
		</div>
	);
}
