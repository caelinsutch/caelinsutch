import { test } from "node:test";
import assert from "node:assert/strict";
import { time, targets, checkQueue } from "./plan.mjs";
import { convert } from "./import.mjs";

const plan = {
	link: "https://caelinsutch.substack.com/p/example",
	publishedAt: "2026-12-27T15:00:00-08:00",
	followUpAt: "2026-12-28T12:00:00-08:00",
	thread: ["A question", "An answer", "Why I wrote this"],
	followUp: "A different angle",
};
const [thread, follow, combined] = targets(plan);
test("Pacific labels and daylight saving offsets", () => {
	assert.equal(thread.when.label, "Sun, Dec 27, 2026 at 3:00 PM");
	assert.equal(follow.when.clock, "12:00 PM");
	assert.equal(time("2027-06-01T00:00:00-07:00").clock, "12:00 AM");
	assert.throws(() => time("2027-06-01T00:00:00-08:00"));
	assert.throws(() => time("2027-03-14T02:30:00-08:00"));
	assert.throws(() => targets({ ...plan, followUpAt: plan.publishedAt }));
});
test("one link per release, numbered thread, combined LinkedIn copy", () => {
	assert.deepEqual(thread.copy, [
		"1/ A question",
		"2/ An answer",
		"3/ Why I wrote this\n\n" + plan.link,
	]);
	assert.deepEqual(combined.copy, [[...plan.thread, plan.link].join("\n\n")]);
	assert.throws(() => targets({ ...plan, followUp: "" }));
});
test("queue collisions, duplicates and unreadable queues", () => {
	const queued = (text, time = thread.when.label) => ({ x: "Will send on " + time + "\n" + text });
	assert.equal(checkQueue(thread, queued("Something else")), "time conflict");
	assert.equal(checkQueue(thread, queued("1/ A question\n2 more posts")), "matching preview");
	assert.equal(checkQueue(thread, queued("1/ A question\n1 more post")), "check thread");
	assert.equal(
		checkQueue(thread, queued("1/ A question", follow.when.label)),
		"possible duplicate",
	);
	assert.equal(checkQueue(thread, queued("Another post", follow.when.label)), "free");
	assert.throws(() => checkQueue(thread, { x: "Still loading" }));
	assert.throws(() => checkQueue(combined, { linkedin: "", count: 1 }));
});
test("import preserves emphasis and sources and refuses unsupported blocks", () => {
	const source = {
		title: "Example",
		description: "About",
		address: plan.link + "?utm_source=test",
		schedule: "Scheduled for Dec 27 at 3:00 pm",
		blocks: [
			{
				tag: "p",
				children: [
					{ tag: "strong", children: ["Read "] },
					{ tag: "a", href: "https://example.com/", children: ["this"] },
				],
			},
		],
	};
	const article = convert(source, plan);
	assert.equal(article.plan.link, plan.link);
	assert(article.mdx.includes("**Read** [this](https://example.com/)"));
	assert.throws(() => convert({ ...source, schedule: "Scheduled for Dec 27 at 5:00 pm" }, plan));
	assert.throws(() => convert({ ...source, blocks: [{ tag: "iframe", children: [] }] }, plan));
	assert.throws(() =>
		convert({ ...source, blocks: [{ tag: "p", children: ["import test from 'x'"] }] }, plan),
	);
});
