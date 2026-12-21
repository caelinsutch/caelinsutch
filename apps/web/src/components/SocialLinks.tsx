import { LinkedIn, XLogo } from "@caelinsutch/ui/icons";
export function SocialLinks() {
	return (
		<div className="social">
			<a
				aria-label="LinkedIn"
				href="https://www.linkedin.com/in/caelinsutch"
				target="_blank"
				rel="noreferrer"
			>
				<LinkedIn ssr size={24} />
			</a>
			<a aria-label="X" href="https://x.com/caelin_sutch" target="_blank" rel="noreferrer">
				<XLogo ssr size={20} />
			</a>
		</div>
	);
}
