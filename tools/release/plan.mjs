import assert from "node:assert/strict";
const zone = "America/Los_Angeles";
export function time(iso) {
	assert(
		/^\d{4}-\d\d-\d\dT\d\d:\d\d:00[+-]\d\d:\d\d$/.test(iso),
		"Use a timestamp with a Pacific offset, e.g. 2026-12-27T15:00:00-08:00",
	);
	const date = new Date(iso);
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat("en-US", {
			timeZone: zone,
			month: "short",
			day: "numeric",
			year: "numeric",
			weekday: "short",
			hour: "numeric",
			minute: "2-digit",
			hour12: true,
		})
			.formatToParts(date)
			.map((p) => [p.type, p.value]),
	);
	const { month, day, year, hour, minute, weekday, dayPeriod } = parts;
	const calendar = new Intl.DateTimeFormat("sv-SE", {
		timeZone: zone,
		dateStyle: "short",
		timeStyle: "medium",
	}).format(date);
	assert.equal(
		calendar,
		iso.slice(0, 19).replace("T", " "),
		"Check date and Pacific daylight-saving offset",
	);
	const clock = hour + ":" + minute + " " + dayPeriod;
	const short = month + " " + day;
	return {
		clock,
		day,
		month,
		year,
		hour,
		minute,
		dayPeriod,
		weekday,
		short,
		date: iso.slice(0, 10).split("-"),
		label: weekday + ", " + short + ", " + year + " at " + clock,
	};
}

export function targets(plan) {
	const { publishedAt, followUpAt, thread, followUp, link } = plan;
	assert(Date.parse(followUpAt) > Date.parse(publishedAt), "Follow-up must be later than launch");
	assert(
		Array.isArray(thread) && thread.length >= 2 && thread.every((s) => s.trim()) && followUp.trim(),
		"Fill in the thread and followUp copy",
	);
	assert(
		![...thread, followUp].some((s) => s.includes(link)),
		"Leave out the article link. It is added automatically.",
	);
	const append = (text) => text.trim() + "\n\n" + link;
	const result = [];
	for (const network of ["x", "linkedin"]) {
		const launch =
			network === "x"
				? thread.map((s, i) => i + 1 + "/ " + s.trim())
				: [thread.map((s) => s.trim()).join("\n\n")];
		launch[launch.length - 1] = append(launch.at(-1));
		for (const [at, copy] of [
			[publishedAt, launch],
			[followUpAt, [append(followUp)]],
		]) {
			const when = time(at);
			if (network === "linkedin")
				assert(Number(when.minute) % 15 === 0, "LinkedIn requires a quarter hour");
			result.push({ network, at, when, copy });
		}
	}
	return result;
}

export function checkQueue({ network, when, copy }, queues) {
	const prefix = network === "x" ? "Will send on " : "Posting ";
	const items = queues[network].split(new RegExp("^" + prefix, "m")).slice(1);
	if (network === "linkedin") assert.equal(items.length, queues.count, "LinkedIn queue incomplete");
	else
		assert(
			items.length ||
				/no scheduled posts|no scheduled posts yet|don’t have any scheduled/i.test(queues.x),
			"X queue could not be read",
		);
	const normalize = (s) => s.replace(/\s+/g, " ").trim();
	const start = normalize(
		copy[0].replace(/https:\/\/caelinsutch\.substack\.com\/p\/[^\s]+$/, ""),
	).slice(0, 85);
	const same = items.filter((item) => normalize(item).includes(start));
	const slot = items.filter((item) => item.startsWith(when.label + "\n"));
	if (same.length === 1 && slot.length === 1 && same[0] === slot[0]) {
		if (copy.length > 1 && !same[0].includes(copy.length - 1 + " more post")) return "check thread";
		// LinkedIn exposes full text but shortens outbound links. X can truncate previews.
		if (
			network === "linkedin" &&
			!normalize(same[0]).includes(
				normalize(copy[0].split("\n\nhttps://caelinsutch.substack.com/")[0]),
			)
		)
			return "check copy";
		return "matching preview";
	}
	return same.length ? "possible duplicate" : slot.length ? "time conflict" : "free";
}
