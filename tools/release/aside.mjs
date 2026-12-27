// All browser work runs inside Aside, using the signed-in profile.
export async function aside(fn, input) {
	const code =
		"const result = await (" +
		fn.toString() +
		")(" +
		JSON.stringify(input) +
		");console.log('RELEASE_RESULT'+JSON.stringify(result))";
	const proc = Bun.spawn(
		["aside", "repl", "--agent", "codex", "--title", "Article release", "--json", code],
		{ stdout: "pipe", stderr: "inherit" },
	);
	const output = await new Response(proc.stdout).text();
	const run = JSON.parse(output).run;
	const message = run.content.map((c) => c.text).join("\n");
	const line = message.split("\n").find((l) => l.startsWith("RELEASE_RESULT"));
	if ((await proc.exited) || run.error || !line)
		throw Error(JSON.stringify(run.error) + " " + message);
	return JSON.parse(line.slice("RELEASE_RESULT".length));
}

export async function source({ url, id }) {
	const share = await openTab(url, { waitUntil: "domcontentloaded" });
	const field = share.getByRole("textbox").first();
	await field.waitFor({ timeout: 10000 });
	const address = await field.evaluate((el) => el.value || el.innerText || el.placeholder);
	const editor = await openTab("https://caelinsutch.substack.com/publish/post/" + id, {
		waitUntil: "domcontentloaded",
	});
	await editor.waitForSelector(".ProseMirror p", { timeout: 10000 });
	const title = await editor.locator("textarea.page-title").inputValue();
	const description = await editor.locator("textarea.subtitle").inputValue();
	const schedule = await editor
		.getByText(/^Scheduled for /)
		.first()
		.innerText();
	const blocks = await editor.locator(".ProseMirror").evaluate((root) => {
		function convert(el) {
			if (el.nodeType === 3) return el.textContent;
			if (el.matches("div") && el.querySelector(".subscription-widget")) return null;
			if (el.matches("div") && el.querySelector("figure img")) {
				const image = el.querySelector("figure img");
				const url = decodeURIComponent(image.src).match(
					/https:\/\/substack-post-media\.s3\.amazonaws\.com\/public\/images\/[^?#\s]+/,
				);
				if (!url || el.querySelector("figcaption")?.textContent.trim())
					throw Error("Review image or caption manually");
				return { cover: url[0], alt: image.alt };
			}
			const tag = el.localName;
			if (
				![
					"a",
					"p",
					"em",
					"strong",
					"h2",
					"h3",
					"li",
					"ul",
					"ol",
					"hr",
					"blockquote",
					"br",
				].includes(tag)
			)
				throw Error("Unsupported article element: " + tag);
			return {
				tag,
				href: tag === "a" ? el.href : undefined,
				children: Array.from(el.childNodes, convert),
			};
		}
		return Array.from(root.children, convert).filter(Boolean);
	});
	return { title, description, address, schedule, blocks };
}

export async function queues() {
	const me = (await linkedin.getMe()).included.find((m) => m.publicIdentifier);
	if (me?.publicIdentifier !== "caelinsutch") throw Error("Check LinkedIn profile");
	const x = await openTab("https://x.com/compose/post/unsent/scheduled");
	await x.getByText("Scheduled", { exact: true }).last().waitFor({ timeout: 10000 });
	if (
		(await x.locator('a[data-testid="AppTabBar_Profile_Link"]').first().getAttribute("href")) !==
		"/caelin_sutch"
	)
		throw Error("Check X profile");
	const p = await openTab("https://www.linkedin.com/feed");
	await p.getByText("Start a post", { exact: true }).first().click({ timeout: 10000 });
	await p.getByRole("button", { name: "Post options", exact: true }).click();
	await p
		.getByText(/^Scheduled posts/)
		.first()
		.click();
	await p
		.getByText(/^Scheduled \(\d+\)/)
		.first()
		.waitFor();
	const count = Number(
		(
			await p
				.getByText(/^Scheduled \(\d+\)/)
				.first()
				.innerText()
		).match(/\d+/)[0],
	);
	if (count)
		await p
			.getByText(/^Posting (Sun|Mon|Tue|Wed|Thu|Fri|Sat)/)
			.first()
			.waitFor({ timeout: 8000 });
	const list = (await p.locator("body").innerText()).split("Skip to search")[0];
	const tweets = await x.locator('[role="dialog"]').last().innerText();
	return { x: tweets, linkedin: list, count };
}
