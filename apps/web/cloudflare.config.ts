import { readFileSync } from "node:fs";
import { defineConfig } from "cf/config";
import { z } from "astro/zod";

// Cloudflare denies Vite access to modules imported by this config.
// Read the public scene data without making it a config module.
const scene = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/) });
const catalog = z
	.object({ webGLExperiments: z.array(scene), fingerPeople: scene })
	.parse(
		JSON.parse(readFileSync(new URL("./src/experiments/scenes.json", import.meta.url), "utf8")),
	);
const scenes = [...catalog.webGLExperiments, catalog.fingerPeople];

export default defineConfig(() => ({
	worker: {
		entrypoint: "./src/worker.ts",
		assets: {
			runWorkerFirst: [
				"/",
				"/sitemap.xml",
				"/about",
				"/about/",
				...scenes.flatMap(({ slug }) => ["/experiments/" + slug, "/experiments/" + slug + "/"]),
			],
		},
		name: "caelinsutch",
		compatibilityDate: "2026-08-09",
		compatibilityFlags: ["nodejs_compat"],
		domains: ["caelinsutch.com", "www.caelinsutch.com"],
	},
}));
