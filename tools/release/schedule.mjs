// Runs inside Aside. Verify the account, full composer contents and platform's
// local-time confirmation immediately before clicking the native Schedule button.
export async function schedule({ network, copy, when, submit }) {
	const requireMatch = (ok, message) => {
		if (!ok) throw Error(message);
	};
	if (network === "x") {
		const p = await openTab("https://x.com/compose/post");
		const d = p
			.locator('[role="dialog"]')
			.filter({ has: p.getByRole("textbox", { name: "Post text" }) })
			.last();
		const boxes = d.getByRole("textbox", { name: "Post text" });
		const click = (name) => d.getByRole("button", { name, exact: true }).click();
		await boxes.first().waitFor({ timeout: 10000 });
		requireMatch(
			(await p.locator('a[data-testid="AppTabBar_Profile_Link"]').first().getAttribute("href")) ===
				"/caelin_sutch",
			"Wrong X profile",
		);
		requireMatch(!(await boxes.first().innerText()).trim(), "Nonempty draft");
		for (const [i, text] of copy.entries()) {
			if (i) await click("Add post");
			await boxes.last().fill(text);
		}
		await click("Schedule post");
		const selects = p.locator("select");
		const [year, month, day] = when.date;
		for (const [i, value] of [
			[2, year],
			[1, "1"],
			[0, String(Number(month))],
			[1, String(Number(day))],
			[3, when.hour],
			[4, String(Number(when.minute))],
			[5, when.dayPeriod.toLowerCase()],
		]) {
			await selects.nth(i).selectOption({ value });
		}
		const time = "Will send on " + when.label;
		const modal = p.locator('[role="dialog"]').last();
		await modal.getByText(time, { exact: true }).waitFor();
		requireMatch(
			/Pacific (Standard|Daylight) Time/.test(await modal.innerText()),
			"Check X timezone",
		);
		await p.getByRole("button", { name: "Confirm", exact: true }).click();
		requireMatch(
			JSON.stringify(await boxes.allInnerTexts()) === JSON.stringify(copy),
			"X text changed",
		);
		requireMatch((await d.innerText()).split(time).length === copy.length + 1, "Check X schedule");
		requireMatch(
			await d.getByRole("button", { name: "Schedule", exact: true }).isEnabled(),
			"X cannot schedule this copy",
		);
		if (!submit) return "preview";
		await click("Schedule");
		await p
			.getByText("Your post will be sent on " + when.label, { exact: false })
			.first()
			.waitFor({ timeout: 8000 });
	} else {
		const me = (await linkedin.getMe()).included.find((m) => m.publicIdentifier);
		requireMatch(me?.publicIdentifier === "caelinsutch", "Check LinkedIn profile");
		const p = await openTab("https://www.linkedin.com/feed");
		const choose = (t) => p.getByText(t, { exact: true }).first().click({ timeout: 10000 });
		const click = (name) => p.getByRole("button", { name, exact: true }).last().click();
		await choose("Start a post");
		const ed = p.locator("[contenteditable=true]");
		requireMatch(!(await ed.innerText()).trim(), "Nonempty draft");
		requireMatch(
			(await ed.evaluate(
				(e) => e.ownerDocument.defaultView.Intl.DateTimeFormat().resolvedOptions().timeZone,
			)) === "America/Los_Angeles",
			"Check LinkedIn timezone",
		);
		await ed.click();
		for (const [i, paragraph] of copy[0].split("\n").entries()) {
			if (i) await p.keyboard.press("Enter");
			if (paragraph) await p.keyboard.insertText(paragraph);
		}
		await click("Post options");
		await choose("Schedule this post");
		const [year, month, day] = when.date;
		for (const [i, value] of [
			[0, month + "/" + day + "/" + year],
			[1, when.clock],
		]) {
			const field = p.locator("input:visible").nth(i);
			await field.click();
			await field.press("Meta+a");
			await p.keyboard.insertText(value);
			await field.press("Tab");
		}
		const stamp = "Posting at " + when.weekday + ", " + when.short + ", " + when.clock;
		await p.getByText(stamp, { exact: true }).waitFor();
		requireMatch(
			(await p.locator("input:visible").first().inputValue()) === month + "/" + day + "/" + year,
			"Check LinkedIn date",
		);
		await click("Confirm");
		await ed.waitFor();
		requireMatch(
			(await ed.evaluate((e) =>
				Array.from(e.children)
					.map((n) => n.textContent)
					.join("\n"),
			)) === copy[0],
			"LinkedIn text changed",
		);
		await p.getByText(stamp, { exact: true }).waitFor();
		await p.getByRole("button", { name: "Post to Anyone", exact: true }).waitFor();
		if (!submit) return "preview";
		await click("Schedule");
		await p.waitForURL(/\/feed\//, { timeout: 10000 });
		await p.getByText("View scheduled posts", { exact: true }).first().waitFor();
	}
	return "submitted";
}
