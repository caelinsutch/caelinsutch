import { dustOff } from "@caelinsutch/arcade/config";
export const embeddedExperiments = [
	{ slug: "leaves", title: "Leaf Drift" },
	{ slug: "microclimate", title: "Microclimate" },
	{ slug: "flag-pin", title: "American Flag Pin" },
	{ slug: "relief", title: "Gilded Relief" },
];

export const experiments = [
	...embeddedExperiments,
	{ slug: dustOff.slug, title: dustOff.title, href: `https://${dustOff.domain}` },
];
