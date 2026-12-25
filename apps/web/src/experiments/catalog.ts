import { dustOff, shortStack } from "@caelinsutch/arcade/config";
import { scenes } from "./scenes";
export const experiments = [
	...scenes,
	{
		slug: "arm-index",
		title: "Arm Index",
		description: "Browse robot arms and compare price, payload, and reach side by side.",
		href: "https://arm-index.caelinsutch.com/",
	},
	{
		slug: "garden-verse",
		title: "Garden Verse",
		description: "A typeface that turns poetry into botanical drawings.",
		href: "https://garden-verse.caelinsutch.com/",
	},
	{
		slug: "agency-seals",
		title: "Agency Seals",
		description: "Explore and download seals from 167 U.S. federal agencies.",
		href: "https://agency-seals.caelinsutch.com/",
	},
	{
		slug: "design-system",
		title: "Caelin Design System",
		description:
			"Browse the colors, typography, icons, and interactive components used on this site.",
		href: "https://ui.caelinsutch.com/",
	},
	{ slug: dustOff.slug, title: dustOff.title, preview: "image", href: `https://${dustOff.domain}` },
	{
		slug: shortStack.slug,
		title: shortStack.title,
		download: "Short-Stack.dmg",
		href: import.meta.env.DEV
			? `${import.meta.env.PUBLIC_SHORT_STACK_URL ?? "http://localhost:8788"}/short-stack/download`
			: `https://${shortStack.domain}/${shortStack.slug}/download`,
	},
];
