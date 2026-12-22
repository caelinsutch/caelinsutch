import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { projects } from "../components/Work";
import { experiments } from "../experiments/catalog";

export const prerender = true;

const origin = "https://caelinsutch.com";

export const GET: APIRoute = async () => {
	const posts = (await getCollection("blog")).sort(
		(a, b) => b.data.date.getTime() - a.data.date.getTime(),
	);
	const lines = [
		"# Caelin Sutch",
		"",
		"> Caelin Sutch builds software at the National Design Studio in Washington, DC. This is his personal portfolio, with essays, selected work, interactive experiments, and photography.",
		"",
		"## Selected work",
		"",
		...projects.map(({ name, id, description }) => `- [${name}](${origin}/#${id}): ${description}`),
		"",
		"## Writing",
		"",
		...posts.map(
			({ id, data }) =>
				`- [${data.title}](${origin}/blog/${id}): ${data.date.toISOString().slice(0, 10)} — ${data.description}`,
		),
		"",
		"## Experiments",
		"",
		...experiments.map((item) => {
			const url =
				"download" in item
					? origin + "/#experiments"
					: "href" in item
						? item.href
						: origin + "/experiments/" + item.slug + "/";
			return `- [${item.title}](${url})`;
		}),
		"",
		"## Optional",
		"",
		`- [Portfolio](${origin}/): Introduction, social profiles, and contact information.`,
		`- [Photography](${origin}/#photographs): A selection of Caelin’s photographs.`,
		"",
	];
	return new Response(lines.join("\n"), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
