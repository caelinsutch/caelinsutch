import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(({ request }, next) => {
	const url = new URL(request.url);

	if (url.hostname === "www.caelinsutch.com") {
		url.hostname = "caelinsutch.com";

		return Response.redirect(url, 301);
	}

	if (url.pathname === "/about" || url.pathname === "/about/") {
		url.pathname = "/";
		return Response.redirect(url, 301);
	}

	if (url.pathname === "/blog" || url.pathname === "/blog/") {
		url.pathname = "/";
		url.hash = "writing";
		return Response.redirect(url, 301);
	}
	return next();
});
