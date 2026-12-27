import assert from "node:assert/strict";

export async function checkSite(slug, article) {
	const timestamp = article.match(/^publishedAt: "([^"]+)"/m)?.[1];
	assert(Number.isFinite(Date.parse(timestamp)), "Missing publishedAt");
	const live = Date.now() >= Date.parse(timestamp);
	const path = "/blog/" + slug;
	async function get(url, status) {
		const response = await fetch("https://caelinsutch.com" + url, {
			signal: AbortSignal.timeout(15000),
		});
		assert.equal(response.status, status, url);
		return response;
	}
	const checks = ["/", "/llms.txt", "/sitemap.xml"].map(async (url) => {
		const text = await (await get(url, 200)).text();
		assert.equal(text.includes(path), live, url + " listing");
	});
	checks.push(
		(async () => {
			const post = await get(path, live ? 200 : 404);
			if (live)
				assert(
					(await post.text()).includes(new Date(timestamp).toISOString()),
					"Publication metadata mismatch",
				);
		})(),
	);
	if (article.includes(path + ".webp"))
		checks.push(
			(async () => {
				const cover = await get(path + ".webp", live ? 200 : 404);
				if (live)
					assert(cover.headers.get("content-type")?.startsWith("image/webp"), "Missing cover");
			})(),
		);
	await Promise.all(checks);
	console.log("Website", path, live ? "live" : "hidden", "·", timestamp);
}
