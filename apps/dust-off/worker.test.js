import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { experimental_readRawConfig, getPlatformProxy } from "wrangler";
import { dustOff, workerConfig } from "@caelinsutch/arcade/config";
import worker from "./worker.js";

await test("Wrangler settings match the shared game config", () => {
	assert.deepEqual(
		experimental_readRawConfig({ config: "wrangler.jsonc" }).rawConfig,
		workerConfig(dustOff),
	);
});

await test("scores are validated, deduplicated and ranked in local D1", async (t) => {
	const { env, dispose } = await getPlatformProxy({ persist: false });
	t.after(dispose);
	const schema = readFileSync("migrations/0001_scores.sql", "utf8");
	await env.DB.exec(schema.replaceAll("\n", " ").replaceAll("; ", ";\n").trim());
	const origin = "https://" + dustOff.domain;
	const endpoint = origin + "/api/scores";
	const submit = (ms, submission = crypto.randomUUID(), source = origin) => {
		const body = JSON.stringify({ name: "ABC", ms, submission });
		return worker.fetch(
			new Request(endpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Content-Length": String(body.length),
					Origin: source,
				},
				body,
			}),
			env,
		);
	};
	assert.equal((await submit(1849)).status, 400);
	const key = crypto.randomUUID();
	assert.equal((await submit(2500, key, "https://example.org")).status, 403);
	const saved = await (await submit(2500, key)).json();
	assert.equal((await (await submit(2000, key)).json()).id, saved.id);
	assert.equal((await submit(1850)).status, 200);
	const result = await (await worker.fetch(new Request(endpoint), env)).json();
	assert.deepEqual(
		result.rows.map((row) => row.ms),
		[1850, 2500],
	);
});
