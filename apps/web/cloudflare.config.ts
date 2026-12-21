import { defineConfig } from "cf/config";

export default defineConfig(() => ({
	worker: {
		name: "caelinsutch",
		compatibilityDate: "2026-08-09",
		compatibilityFlags: ["nodejs_compat"],
		domains: ["caelinsutch.com", "www.caelinsutch.com"],
	},
}));
