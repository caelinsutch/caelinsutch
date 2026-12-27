import { getCollection } from "astro:content";

export async function publishedPosts(now = Date.now()) {
	const posts = await getCollection("blog", ({ data }) => data.publishedAt.getTime() <= now);
	return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}
