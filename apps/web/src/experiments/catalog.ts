import { dustOff, shortStack } from "@caelinsutch/arcade/config";
export const webGLExperiments = [
	{ slug: "leaves", title: "Leaf Drift" },
	{ slug: "microclimate", title: "Microclimate" },
	{ slug: "flag-pin", title: "American Flag Pin" },
	{ slug: "relief", title: "Gilded Relief" },
];

export const experiments = [
	...webGLExperiments,
	{ slug: "finger-people", title: "Finger People" },
	{ slug: dustOff.slug, title: dustOff.title, href: `https://${dustOff.domain}` },
	{
		slug: shortStack.slug,
		title: shortStack.title,
		download: "Short-Stack.dmg",
		href: import.meta.env.DEV
			? `${import.meta.env.PUBLIC_SHORT_STACK_URL ?? "http://localhost:8788"}/short-stack/download`
			: `https://${shortStack.domain}/${shortStack.slug}/download`,
	},
];
