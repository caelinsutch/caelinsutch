import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { aside, source } from "./aside.mjs";
import { time } from "./plan.mjs";

function markdown(node) {
	if (typeof node === "string")
		return node.replace(/\s+/g, " ").replace(/[\\*_\x60[\]{}<>~]/g, "\\$&");
	const { tag, children, href } = node;
	const content = children.map(markdown).join("");
	switch (tag) {
		case "a": {
			const url = new URL(href);
			assert(["https:", "http:", "mailto:"].includes(url.protocol), "Unsupported link");
			return "[" + content + "](" + url.href.replaceAll("(", "%28").replaceAll(")", "%29") + ")";
		}
		case "strong":
		case "em": {
			const mark = tag === "em" ? "_" : "**";
			return content.replace(/^(\s*)(.*?)(\s*)$/s, "$1" + mark + "$2" + mark + "$3");
		}
		case "p":
			assert(!/^(import|export)\b/.test(content.trim()), "Review MDX module syntax");
			return content.trim().replace(/^([>#-]|\d+\.) /, "\\$1 ");
		case "h2":
		case "h3":
			return (tag === "h2" ? "## " : "### ") + content.trim();
		case "ol":
		case "ul":
			return children
				.map((li, i) => (tag === "ul" ? "- " : i + 1 + ". ") + markdown(li))
				.join("\n");
		case "li":
			assert(children.length === 1, "Review nested list");
			return content;
		case "hr":
			return "---";
		case "br":
			return "  \n";
		case "blockquote":
			return children.map((child) => "> " + markdown(child)).join("\n>\n");
		default:
			throw Error("Unsupported element " + tag);
	}
}
export function convert(data, { publishedAt, followUpAt, alt }) {
	const { title, description, address, blocks, schedule } = data;
	const when = time(publishedAt);
	const normalized = (s) => s.toLowerCase().replace(/[\s.]/g, "");
	assert.equal(
		normalized(schedule),
		normalized("Scheduled for " + when.short + " at " + when.clock),
		"Substack schedule mismatch",
	);
	time(followUpAt);
	assert(Date.parse(followUpAt) > Date.parse(publishedAt), "Follow-up must be after launch");
	const url = new URL(address);
	assert.equal(url.origin, "https://caelinsutch.substack.com");
	const slug = url.pathname.match(/^\/p\/([a-z0-9-]+)$/)?.[1];
	assert(slug && title && description && blocks.length, "Missing slug, title, subtitle or article");
	const cover = blocks[0].cover;
	const body = blocks.slice(cover ? 1 : 0).map(markdown);
	if (cover) {
		assert(
			/^https:\/\/substack-post-media\.s3\.amazonaws\.com\/public\/images\/[\w.-]+$/.test(cover),
			"Unexpected cover URL",
		);
		const label = alt || blocks[0].alt;
		assert(label, "Supply cover alt text as the last argument");
		const size = cover.match(/_(\d+)x(\d+)\./);
		const dimensions = size ? ' width="' + size[1] + '" height="' + size[2] + '"' : "";
		const safe = label.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
		body.unshift('<img src="/blog/' + slug + '.webp" alt="' + safe + '"' + dimensions + " />");
	}
	const mdx = [
		"---",
		"title: " + JSON.stringify(title),
		"publishedAt: " + JSON.stringify(publishedAt),
		"description: " + JSON.stringify(description),
		"---",
		"",
		body.join("\n\n"),
		"",
	].join("\n");
	const plan = {
		link: url.origin + url.pathname,
		publishedAt,
		followUpAt,
		thread: ["", "", ""],
		followUp: "",
	};
	return { slug, cover, mdx, plan };
}
export async function prepare([url, publishedAt, followUpAt, alt]) {
	const id = url?.match(
		/^https:\/\/caelinsutch\.substack\.com\/publish\/posts\/detail\/(\d+)\/share-center\/?$/,
	)?.[1];
	assert(id, "Supply your Substack share-center URL");
	assert(Date.parse(publishedAt) > Date.now(), "Choose a future launch time");
	time(publishedAt);
	time(followUpAt);
	const { slug, cover, mdx, plan } = convert(await aside(source, { url, id }), {
		publishedAt,
		followUpAt,
		alt,
	});
	const article = "apps/web/src/content/blog/" + slug + ".mdx";
	const image = "apps/web/src/assets/blog/" + slug + ".webp";
	const file = ".releases/" + slug + ".json";
	for (const path of [article, image, file]) assert(!existsSync(path), "Already exists: " + path);
	mkdirSync(".releases", { recursive: true });
	if (cover) {
		mkdirSync("apps/web/src/assets/blog", { recursive: true });
		const response = await fetch(cover, { redirect: "error" });
		assert(response.ok, "Cover download failed");
		const result = Bun.spawnSync(["cwebp", "-quiet", "-q", "88", "-o", "-", "--", "-"], {
			stdin: new Uint8Array(await response.arrayBuffer()),
			maxBuffer: 8 * 1024 * 1024,
		});
		assert(result.success && result.stdout.length, "cwebp failed");
		writeFileSync(image, result.stdout, { flag: "wx" });
	}
	writeFileSync(article, mdx, { flag: "wx" });
	writeFileSync(file, JSON.stringify(plan, null, 2) + "\n", { flag: "wx", mode: 0o600 });
	console.log("Review", article, "and fill in", file);
}
