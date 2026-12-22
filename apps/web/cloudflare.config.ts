import { scenes } from "./src/experiments/scenes.ts";
import { defineConfig } from "cf/config";

export default defineConfig(() => ({
	worker: {
		entrypoint: "./src/worker.ts",
		assets: {
			runWorkerFirst: [
				"/",
				"/sitemap.xml",
				...scenes.flatMap(({ slug }) => ["/experiments/" + slug, "/experiments/" + slug + "/"]),
			],
		},
		name: "caelinsutch",
		compatibilityDate: "2026-08-09",
		compatibilityFlags: ["nodejs_compat"],
		domains: ["caelinsutch.com", "www.caelinsutch.com"],
	},
}));
