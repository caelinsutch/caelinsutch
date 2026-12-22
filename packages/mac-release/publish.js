import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

function wrangler(args, capture = false) {
	return execFileSync("wrangler", args, {
		encoding: "utf8",
		stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
		env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
	});
}
function sha(data) {
	return createHash("sha256").update(data).digest("hex");
}
function provision(bucket, db) {
	const buckets = wrangler(["r2", "bucket", "list"], true);
	if (!buckets.split("\n").some((line) => line.replace(/^name:\s*/, "").trim() === bucket)) {
		wrangler(["r2", "bucket", "create", bucket, "--no-update-config"]);
	}
	const find = () =>
		JSON.parse(wrangler(["d1", "list", "--json"], true)).find((row) => row.name === db);
	if (!find()) {
		wrangler(["d1", "create", db, "--no-update-config"]);
	}
	const id = find()?.uuid;
	if (!id) {
		throw new Error("Could not resolve D1 database " + db);
	}
	return id;
}
export async function publish({ title, config, mode, downloadURL }) {
	if (!["--local", "--release"].includes(mode)) {
		throw new Error("Choose --local or --release");
	}
	const local = mode === "--local";
	const scope = local ? "--local" : "--remote";
	const bucket = config.r2_buckets[0].bucket_name;
	const db = config.d1_databases[0];
	execFileSync("node", ["--test"], { stdio: "inherit" });
	wrangler(["deploy", "--dry-run"]);
	execFileSync("mac/release.sh", [mode], { stdio: "inherit" });
	const image = "dist/" + title + (local ? " - Local" : "") + ".dmg";
	const digest = sha(readFileSync(image));
	const key = local ? config.vars.RELEASE_KEY : "releases/" + digest + ".dmg";
	if (!local) {
		db.database_id = provision(bucket, db.database_name);
		config.vars.RELEASE_KEY = key;
	}
	const file = ".release-" + process.pid + ".json";
	writeFileSync(file, JSON.stringify(config), { flag: "wx" });
	try {
		const args = ["--config", file];
		wrangler(["d1", "migrations", "apply", db.binding, scope, ...args]);
		const object = bucket + "/" + key;
		wrangler(["r2", "object", "put", object, "--file", image, scope, ...args]);
		const copy = "dist/verified-" + process.pid + ".dmg";
		wrangler(["r2", "object", "get", object, "--file", copy, scope, ...args]);
		const verified = sha(readFileSync(copy)) === digest;
		unlinkSync(copy);
		if (!verified) {
			throw new Error("R2 verification failed before deployment");
		}
		process.stdout.write("Verified " + object + " SHA-256 " + digest + "\n");
		if (local) {
			return;
		}
		wrangler(["deploy", ...args]);
		for (let attempt = 0; attempt < 8; attempt++) {
			const response = await fetch(downloadURL, {
				cache: "no-store",
				signal: AbortSignal.timeout(15_000),
			}).catch(() => null);
			if (response?.ok && sha(new Uint8Array(await response.arrayBuffer())) === digest) {
				process.stdout.write("Verified public download " + downloadURL + "\n");
				return;
			}
			await wait(3000);
		}
		throw new Error(
			"Worker deployed but public download verification failed. Check " + downloadURL,
		);
	} finally {
		unlinkSync(file);
	}
}
