import { getCollection } from "astro:content";
import { scenes } from "../experiments/scenes";
import type { APIRoute } from "astro";
export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
	const posts = await getCollection("blog");
	const paths = [
		"/",
		"/about/",
		...posts.map(({ id }) => "/blog/" + encodeURIComponent(id)),
		...scenes.map(({ slug }) => "/experiments/" + slug + "/"),
	];
	const entries = paths
		.map((path) => `<url><loc>${new URL(path, site).href}</loc></url>`)
		.join("\n");
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`,
		{ headers: { "Content-Type": "application/xml" } },
	);
};
