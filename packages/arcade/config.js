export const dustOff = {
	slug: "dust-off",
	title: "Dust Off!",
	domain: "dustoff.caelinsutch.com",
	minimumMs: 1850,
	allowDownloads: true,
	build: {
		command: "bun run build-client.js",
		watch_dir: [
			"client.js",
			"build-client.js",
			"public/index.html",
			"../../packages/arcade/client.js",
			"../../packages/arcade/config.js",
		],
	},
	worker: "dust-off-arcade",
	database: {
		database_name: "dust-off-arcade-scores",
		database_id: "630107b1-c607-48c3-8c46-b6d6e0e482d2",
	},
	rateLimitNamespace: "7639421",
};

export function workerConfig(game) {
	return {
		$schema: "./node_modules/wrangler/config-schema.json",
		account_id: "e53abdd75e2996c50cd77fa84166a6b3",
		name: game.worker,
		main: "worker.js",
		...(game.bucket
			? null
			: {
					build: game.build ?? {
						command: "bun build client.js --target browser --minify --outdir public/generated",
						watch_dir: ["client.js", "../../packages/arcade/client.js"],
					},
				}),
		compatibility_date: "2026-06-01",
		workers_dev: !game.bucket,
		routes: game.bucket
			? ["/download", "/api/scores"].map((suffix) => ({
					pattern: game.domain + "/" + game.slug + suffix,
					zone_name: game.domain,
				}))
			: [{ pattern: game.domain, custom_domain: true }],
		...(game.bucket
			? {
					r2_buckets: [{ binding: "RELEASES", bucket_name: game.bucket }],
					vars: { RELEASE_KEY: "preview.dmg" },
				}
			: null),
		...(game.bucket ? null : { assets: { directory: "./public" } }),
		ratelimits: [
			{
				name: "SUBMISSIONS",
				namespace_id: game.rateLimitNamespace,
				simple: { limit: 15, period: 60 },
			},
		],
		d1_databases: [{ binding: "DB", ...game.database }],
	};
}

export const shortStack = {
	slug: "short-stack",
	title: "Short Stack",
	domain: "caelinsutch.com",
	scoreType: "plates",
	worker: "short-stack-arcade",
	bucket: "caelinsutch-short-stack-releases",
	allowDownloads: true,
	database: { database_name: "short-stack-arcade-scores" },
	rateLimitNamespace: "7639422",
};
