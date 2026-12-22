import { Button } from "@caelinsutch/ui";
import { LinkedIn, XLogo } from "@caelinsutch/ui/icons";

export function SocialLinks({ plain = false }: { plain?: boolean } = {}) {
	return (
		<div className="social">
			{[
				{
					name: "LinkedIn",
					href: "https://www.linkedin.com/in/caelinsutch",
					icon: <LinkedIn ssr size={24} />,
				},
				{ name: "X", href: "https://x.com/caelin_sutch", icon: <XLogo ssr size={20} /> },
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
