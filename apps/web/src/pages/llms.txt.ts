import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { projects } from "../components/Work";
import { experiments } from "../experiments/catalog";
import { profile } from "../profile";

export const prerender = true;

const { origin, name, intro, organization, organizationUrl, location } = profile;

export const GET: APIRoute = async () => {
	const posts = (await getCollection("blog")).sort(
		(a, b) => b.data.date.getTime() - a.data.date.getTime(),
	);
	const lines = [
		`# ${name}`,
		"",
		`> ${intro} [${organization}](${organizationUrl}) ${location}`,
		"",
		"## Selected work",
		"",
		...projects.map(
			({ name, id, description, contribution }) =>
				`- [${name}](${origin}/#${id}): ${description}${contribution ? " " + contribution : ""}`,
		),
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
			return `- [${item.title}](${url})${"description" in item ? ": " + item.description : ""}`;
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
