import { inspectLayout } from "../src/layout";
import { expect, test } from "@playwright/test";
import { assertLayout, layoutIssues } from "../src/index";

test("layout detector distinguishes overlap and unexpected wrap from intentional reflow", async ({
	page,
}) => {
	await page.setContent(`<main>
 <p style="width:6ch;font:16px monospace">First line</p>
 <div style="display:flex"><button>Next</button><button>Back</button></div>
 </main>`);
	const root = page.locator("main");
	await assertLayout(root, { lines: { p: 2, button: 1 } });
	await page
		.locator("button")
		.last()
		.evaluate((el) => {
			el.style.transform = "translateX(-20px)";
		});
	const failures = await layoutIssues(root, { lines: { p: 1 } });
	expect(failures).toContainEqual(expect.stringContaining("wrapped to 2 lines"));
	expect(failures).toContainEqual(expect.stringContaining("collides with"));
});

test("inline links can wrap between adjacent words without colliding", async ({ page }) => {
	await page.setContent(
		'<main style="font:16px monospace;width:12ch">Before <a href="#">long link</a> after</main>',
	);
	const link = page.locator("a");
	expect(await link.evaluate((el) => el.getClientRects().length)).toBe(2);
	await assertLayout(page.locator("main"), { lines: { a: 2 } });
});

test("misplaced controls report their rendered bounds and offsets", async ({ page }) => {
	await page.setContent(
		'<main style="display:flex;align-items:center;--inset:12px;padding-left:var(--inset);height:60px"><button>Next</button></main>',
	);
	const root = page.locator("main");
	const rules = { placement: [{ selector: "button", centerY: true, inset: "--inset" }] };
	await assertLayout(root, rules);
	await root.locator("button").evaluate((el) => {
		el.style.transform = "translate(4px, 6px)";
	});
	const issues = await root.evaluate(inspectLayout, rules);
	const box = await root.locator("button").boundingBox();
	expect(issues).toMatchObject([
		{ kind: "alignment", amount: 6, box: { left: box?.x, top: box?.y } },
		{ kind: "spacing", amount: 4, box: { left: box?.x, top: box?.y } },
	]);
});
