import assert from "node:assert/strict";
import test from "node:test";
import { searchTools, tools } from "../src/catalog.ts";

await test("The preview stays in source only and each tool appears once", () => {
	const web = searchTools("", "web");
	const source = searchTools(" ", "source");
	assert.equal(web.length, 3);
	assert.equal(source.length, 5);
	assert.equal(new Set([...web, ...source].map((tool) => tool.id)).size, tools.length);
	assert.equal(searchTools("twitter", "web").length, 0);
});
await test("Search combines words, synonyms and filter", () => {
	assert.deepEqual(
		searchTools("  ASCII  Typography ", "all").map((tool) => tool.name),
		["Glyph Studio"],
	);
	assert.equal(searchTools("file", "source").length, 0);
	assert.equal(searchTools("", "all").length, tools.length);
});
