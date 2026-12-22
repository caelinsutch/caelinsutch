export const filters = [
	{ value: "all", label: "All" },
	{ value: "web", label: "Web apps" },
	{ value: "source", label: "Open source" },
] as const;
export type Filter = (typeof filters)[number]["value"];

export const tools = [
	{
		name: "Texture Studio",
		id: "texture",
		description: "Give photos a printed feel with grain, halftones and photocopy effects.",
		keywords: "design filters image",
		url: "https://texture.caelinsutch.com/",
	},
	{
		name: "Glyph Studio",
		id: "glyph",
		description: "Turn an image into ASCII art with your own characters and colors.",
		keywords: "design typography palette",
		url: "https://glyph.caelinsutch.com/",
	},
	{
		name: "Pocket",
		id: "pocket",
		description: "Share a file with a link that expires when you choose.",
		keywords: "upload files sharing",
		url: "https://upload.caelinsutch.com/",
	},
	{
		name: "X Video Downloader",
		id: "x-video",
		description: "Preview the downloader. X currently blocks video lookups for public posts.",
		keywords: "twitter gif mp4",
		preview: "https://x-video.caelinsutch.com/",
	},
	{
		name: "Agency Seals",
		id: "agency-seals",
		description: "Browse U.S. federal agency seals in 3D and export them as SVGs.",
		keywords: "design usa icons webgl",
	},
	{
		name: "D1 Ferry",
		id: "d1-ferry",
		description: "Move large datasets between Cloudflare D1 databases in batches.",
		keywords: "developer cli transfer",
	},
	{
		name: "Local Mac MCP",
		id: "local-mac-mcp",
		description: "Connect to macOS apps through a local MCP server and TypeScript SDKs.",
		keywords: "developer apple integrations",
	},
	{
		name: "Markdown to PDF",
		id: "md-to-pdf",
		description: "Preview a Markdown document and export it as a PDF.",
		keywords: "md converter documents",
	},
] as const;

export function searchTools(query: string, filter: Filter) {
	const terms = query.trim().toLowerCase().split(/\s+/);
	return tools.filter((tool) => {
		const kind = "url" in tool ? "web" : "source";
		const text = [
			tool.name,
			tool.description,
			tool.keywords,
			tool.id,
			kind === "web" ? "web app" : "open source",
		]
			.join(" ")
			.toLowerCase();
		return (filter === "all" || kind === filter) && terms.every((term) => text.includes(term));
	});
}
