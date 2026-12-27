import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { writeFileSync, unlinkSync, existsSync } from "node:fs";
import { aside, queues } from "./aside.mjs";
import { prepare } from "./import.mjs";
import { targets, checkQueue } from "./plan.mjs";
import { checkSite } from "./site.mjs";
import { schedule } from "./schedule.mjs";

const [command, ...args] = process.argv.slice(2);
const help = `bun tools/release prepare SHARE_URL PUBLISHED_AT FOLLOW_UP_AT "Cover description"
bun tools/release review SLUG
bun tools/release schedule SLUG --approved REVIEW_ID
bun tools/release verify SLUG
bun tools/release site SLUG`;

async function main() {
	if (!command || command === "--help") return console.log(help);
	if (command === "prepare") return prepare(args);
	const [slug, flag, approval] = args;
	assert(
		["review", "schedule", "verify", "site"].includes(command) && /^[a-z0-9-]+$/.test(slug || ""),
		help,
	);
	const path = "apps/web/src/content/blog/" + slug + ".mdx";
	const article = await Bun.file(path).text();
	if (command === "site") return checkSite(slug, article);
	if (command === "verify") await checkSite(slug, article);
	const plan = await Bun.file(".releases/" + slug + ".json").json();
	assert.equal(plan.link, "https://caelinsutch.substack.com/p/" + slug);
	assert.equal(
		article.match(/^publishedAt: "([^"]+)"/m)?.[1],
		plan.publishedAt,
		"Site and social launch times must match",
	);
	const rows = targets(plan);
	const id = createHash("sha256")
		.update(JSON.stringify(rows))
		.update(article)
		.digest("hex")
		.slice(0, 12);
	if (command === "schedule")
		assert(flag === "--approved" && approval === id, "Review the current copy and times first");
	const read = async () => {
		const q = await aside(queues, {});
		return rows.map((row) => checkQueue(row, q));
	};
	const states = await read();
	for (const [i, row] of rows.entries()) {
		console.log("\n" + row.network + " · " + row.when.label + " Pacific · " + states[i]);
		if (command === "review") console.log(row.copy.join("\n\n——\n\n"));
	}
	if (command === "review") return console.log("\nReview ID", id);
	if (command === "verify") {
		assert(
			states.every((s) => s === "matching preview"),
			"Check queues manually",
		);
		return;
	}
	assert(
		states.every((s) => s === "free" || s === "matching preview"),
		"Resolve conflicts before scheduling",
	);
	const pending = rows.filter((_, i) => states[i] === "free");
	if (!pending.length) return console.log("All previews already present. Nothing submitted.");
	for (const row of pending) {
		assert(Date.parse(row.at) > Date.now(), "Cannot schedule in the past");
		assert(
			!existsSync(".releases/" + slug + "-" + row.network + "-" + Date.parse(row.at) + ".pending"),
			"Check prior submission before retrying",
		);
	}
	// Validate all composers before submitting the first item.
	for (const row of pending) await aside(schedule, { ...row, submit: false });
	for (const row of pending) {
		const marker = ".releases/" + slug + "-" + row.network + "-" + Date.parse(row.at) + ".pending";
		const state = (await read())[rows.indexOf(row)];
		assert.equal(state, "free", "Queue changed. Review again.");
		writeFileSync(marker, id, { flag: "wx" });
		await aside(schedule, { ...row, submit: true });
		assert.equal(
			(await read())[rows.indexOf(row)],
			"matching preview",
			"Submission unconfirmed. Check the native queue.",
		);
		unlinkSync(marker);
		console.log("Verified", row.network, row.when.label);
	}
}
main().catch((error) => {
	console.error(error.message);
	process.exitCode = 1;
});
