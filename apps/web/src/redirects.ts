import { scenes } from "./experiments/scenes";

const scenePaths = new Set(scenes.map(({ slug }) => "/experiments/" + slug));
export function redirectTarget(url: URL) {
	const before = url.href;
	if (url.hostname === "www.caelinsutch.com") {
		url.hostname = "caelinsutch.com";
	}
	if (url.hostname === "caelinsutch.com") {
		url.protocol = "https:";
	}
	if (url.pathname === "/about") {
		url.pathname = "/about/";
	} else if (/^\/blog\/?$/.test(url.pathname)) {
		url.pathname = "/";
		url.hash = "writing";
	} else if (/^\/blog\/[^/]+\/$/.test(url.pathname)) {
		url.pathname = url.pathname.slice(0, -1);
	} else if (scenePaths.has(url.pathname)) {
		url.pathname += "/";
	}
	return url.href === before ? null : url.href;
}
