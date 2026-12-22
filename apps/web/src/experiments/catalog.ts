import { dustOff } from "@caelinsutch/arcade/config";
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
];
