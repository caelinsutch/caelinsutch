import type { APIRoute } from "astro";
import { publishedPosts } from "../../writing";

// Avoid putting scheduled covers in the public asset directory.
const covers = import.meta.glob<string>("../../assets/blog/*.webp", {
	query: "?inline",
	import: "default",
});

export const GET: APIRoute = async ({ params }) => {
	const cover = covers[`../../assets/blog/${params.slug}.webp`];
	if (!cover || !(await publishedPosts()).some((post) => post.id === params.slug)) {
		return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
	}
	const image = await cover();
	return new Response(
		Uint8Array.from(atob(image.split(",")[1]), (c) => c.charCodeAt(0)),
		{
			headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=3600" },
		},
	);
};
