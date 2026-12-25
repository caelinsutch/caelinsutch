# Shared browser checks

`@caelinsutch/browser-tests` is a test-only Bun workspace package. The design system and app tests share the same Playwright version, viewport projects, layout assertions and motion recorder. Nothing imports Playwright in the shipped pages.

## Run locally

From the repository root, install the workspace and Paper Browser dependencies and the matching Chromium shell.

```sh
bun install --frozen-lockfile
npm ci --prefix paper-browser
(cd packages/browser-tests && bunx playwright install chromium --only-shell)
bun run test:e2e
```

- `bun run test:e2e:apps` builds and checks the app front ends.
- `bun run --cwd packages/ui test:e2e` runs the gallery alone.
- `bun run --cwd packages/browser-tests test:e2e --project 390 -g "tools search"` reruns a focused test against existing assets.

The Ox workflow runs both suites before deployment. Each package saves failure screenshots and traces under its own `test-results/`. Download the `browser-failures` artifact and run `bunx playwright show-trace <trace.zip>` from this directory.

## Add another app

For a static build, add the output directory to `assets` in [apps.spec.ts](e2e/apps.spec.ts) and its build command to the root `test:e2e:apps` script. Write a test that opens the page, waits for the UI it exercises and checks the smallest useful region. For example, a toolbar that must stay on one line could use the following test.

```ts
test("toolbar", async ({ page }) => {
	await open(page, "tools");
	const toolbar = page.locator(".toolbar");
	await assertLayout(toolbar, { lines: { "[role=radio]": 1 } });
	await aligned(toolbar.getByRole("radio"), "y");
});
```

For an app with its own Playwright server, add `@caelinsutch/browser-tests` as a `workspace:*` dev dependency and `@playwright/test` from `catalog:tooling`. Import the assertions from `@caelinsutch/browser-tests` and spread `browserDefaults` from `@caelinsutch/browser-tests/config` into its Playwright config. See [the gallery](../ui/playwright.config.ts) for an example.

## Scope

- The five projects use Chromium at 320, 390, 768, 980 and 1280 CSS pixels. Each app test runs at every width.
- `assertLayout` checks visible text and control collisions and optional line limits. Use `ignore` for deliberate layering such as the botanical illustration. Use `centered`, `aligned`, `near`, `gap`, `nestedCorners`, `box` and `iconSize` for geometry, and `observeMotion` before the interaction for actual CSS transitions.
- `openStatic` from `@caelinsutch/browser-tests/static` serves files through Playwright routing. It blocks remote traffic, non-GET requests and media streams. Use a fresh page per app and block service workers. Tests cover rendered controls and selected interactions, including the Short Stack download link on the portfolio. Native windows, canvas pixels, dynamic server routes, capture, analytics, downloads and leaderboard services are outside these checks.
