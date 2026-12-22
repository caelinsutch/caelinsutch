import { isCancelledError, QueryClient } from "@tanstack/query-core";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createLeaderboardClient } from "./client.js";

const score = { name: "ABC", ms: 2300, submission: crypto.randomUUID() };
const saved = { id: 1, rows: [{ id: 1, name: score.name, ms: score.ms }] };

await test("concurrent and fresh reads share a request, then a submission updates the cache", async (t) => {
	const fetchMock = t.mock.method(globalThis, "fetch", async (url, options) => {
		assert.equal(url, "/api/scores");
		if (options.method === "POST") {
			assert.deepEqual(JSON.parse(options.body), score);
			return Response.json(saved);
		}
		return Response.json({ rows: [] });
	});
	const board = createLeaderboardClient();
	assert.deepEqual(await Promise.all([board.loadScores(), board.loadScores()]), [[], []]);
	assert.deepEqual(await board.loadScores(), []);
	assert.equal(fetchMock.mock.callCount(), 1);
	assert.deepEqual(await board.submitScore(score), saved);
	assert.deepEqual(await board.loadScores(), saved.rows);
	assert.equal(fetchMock.mock.callCount(), 2);
});

await test("a successful write cancels a pending stale read", async (t) => {
	t.mock.method(globalThis, "fetch", async (_url, { method, signal }) => {
		if (method === "POST") {
			return Response.json(saved);
		}
		return new Promise((_, reject) => {
			signal.addEventListener("abort", () => reject(signal.reason));
		});
	});
	const board = createLeaderboardClient();
	const pending = assert.rejects(board.loadScores(), isCancelledError);
	await board.submitScore(score);
	await pending;
	assert.deepEqual(await board.loadScores(), saved.rows);
});

await test("failed submissions are surfaced without automatic retries", async (t) => {
	const fetchMock = t.mock.method(globalThis, "fetch", async () =>
		Response.json({}, { status: 429 }),
	);
	await assert.rejects(createLeaderboardClient().submitScore(score), /429/);
	assert.equal(fetchMock.mock.callCount(), 1);
});

await test("preloaded rankings remain available during a failed refresh", async (t) => {
	const client = new QueryClient();
	const board = createLeaderboardClient("/api/scores", client);
	const requests = t.mock.method(globalThis, "fetch", async () =>
		Response.json({}, { status: 503 }),
	);
	requests.mock.mockImplementationOnce(async () => Response.json(saved));
	assert.equal(board.cachedScores(), undefined);
	await board.loadScores();
	assert.deepEqual(board.cachedScores(), saved.rows);
	await client.invalidateQueries();
	const refresh = board.loadScores();
	assert.deepEqual(board.cachedScores(), saved.rows);
	await assert.rejects(refresh, /503/);
	assert.deepEqual(board.cachedScores(), saved.rows);
});
