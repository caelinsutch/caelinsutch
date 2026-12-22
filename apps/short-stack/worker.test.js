import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { experimental_readRawConfig, getPlatformProxy } from "wrangler";
import { shortStack, workerConfig } from "@caelinsutch/arcade/config";
import worker from "./worker.js";

await test("Wrangler settings match the shared game config", () => {
	assert.deepEqual(
		experimental_readRawConfig({ config: "wrangler.jsonc" }).rawConfig,
		workerConfig(shortStack),
	);
});

await test("scores are validated, deduplicated and ranked in local D1", async (t) => {
	const { env, dispose } = await getPlatformProxy({ persist: false });
	t.after(dispose);
	const schema =
		readFileSync("migrations/0001_scores.sql", "utf8") +
		readFileSync("migrations/0002_plate_scores.sql", "utf8") +
		"INSERT INTO scores(submission,name,plates) VALUES('legacy','OLD',12); " +
		readFileSync("migrations/0003_endless.sql", "utf8");
	await env.DB.exec(schema.replaceAll("\n", " ").replaceAll("; ", ";\n").trim());
	const origin = "https://" + shortStack.domain;
	const endpoint = origin + "/short-stack/api/scores";
	const submit = (plates, submission = crypto.randomUUID(), source = "null") => {
		const body = JSON.stringify({ name: "ABC", plates, submission });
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
	assert.equal((await submit(Number.MAX_SAFE_INTEGER + 1)).status, 400);
	assert.equal((await submit(0)).status, 400);
	assert.equal((await submit(1.5)).status, 400);
	const key = crypto.randomUUID();
	assert.equal((await submit(7, key, "https://example.org")).status, 403);
	const saved = await (await submit(7, key)).json();
	assert.equal((await (await submit(8, key)).json()).id, saved.id);
	assert.equal((await submit(34)).status, 200);
	assert.equal((await submit(34)).status, 200);
	const result = await (await worker.fetch(new Request(endpoint), env)).json();
	assert.deepEqual(
		result.rows.map((row) => [row.plates, row.rank]),
		[
			[34, 1],
			[34, 1],
			[12, 3],
			[7, 4],
		],
	);
});

await test("only the configured R2 release is downloadable", async (t) => {
	const { env, dispose } = await getPlatformProxy({ persist: false });
	t.after(dispose);
	const get = (path, method = "GET") =>
		worker.fetch(new Request("https://caelinsutch.com/short-stack/" + path, { method }), env);
	assert.equal((await get("download")).status, 404);
	await env.RELEASES.put(env.RELEASE_KEY, "verified image");
	await env.RELEASES.put("other.dmg", "unpublished");
	const response = await get("download?key=other.dmg");
	assert.equal(
		response.headers.get("content-disposition"),
		'attachment; filename="Short-Stack.dmg"',
	);
	assert.equal(await response.text(), "verified image");
	const head = await get("download", "HEAD");
	assert.equal(head.headers.get("content-length"), "14");
	assert.equal(await head.text(), "");
	assert.equal((await get("download", "POST")).status, 405);
	assert.equal((await get("game/index.html")).status, 404);
});
