# Caelin Design System

`@caelinsutch/ui` is the shared React 19 package for the Caelin design system. It provides StyleX styles, Base UI controls, theme tokens, Streamline icons and a gallery of 34 examples.

[Browse the design system](https://ui.caelinsutch.com). The shared Ox workflow builds and publishes the gallery to Cloudflare when changes to `packages/ui` or shared build inputs land on `main`. To redeploy just the gallery, run the workflow manually with directory `packages/ui`.

## Local development

Run these commands from the repository root with Bun.

```sh
bun install
bun run --cwd packages/ui dev
```

Open the URL printed by Portless. Astro serves the gallery at `/` with live reload. To test the production build, run `bun run --cwd packages/ui build` and then `bun run --cwd packages/ui preview`.

- `bun run test` checks the UI package with TypeScript.
- `bun run build` builds the gallery and the Astro app through Turborepo.
- `bun run lint` runs Cloudflare’s Oxlint preset, custom component rules and CSS checks across all workspaces. Use shared controls from `@caelinsutch/ui` in apps. Define raw color and type values in the UI theme, then reference their CSS variables in components.
- `bun run format:check` checks Oxfmt formatting. Run `bun run format` to apply it.

## Browser checks

Run the gallery checks from `packages/ui`. Install the Chromium shell once per Playwright version.

```sh
bunx playwright install chromium --only-shell
bun run test:e2e
```

The command builds the static gallery and serves it on port 4679. To rerun one example against the last build, use `bunx playwright test --project 390 -g pagination`. The Ox workflow runs the suite before deployment. Failing tests save screenshots and traces in `test-results/` and CI uploads them as `browser-failures`. Open a trace with `bunx playwright show-trace <path-to-trace.zip>`.

Every gallery entry runs at 320, 390, 768, 980 and 1280 CSS pixels. The tests wait for hydration and fonts, check for horizontal overflow and collisions, and measure text lines with DOM ranges. The detector compares visible text, controls, icons and media. It skips hidden content and offscreen content deferred by the browser. It cannot judge the shapes painted inside images or the optical weight of a glyph.

When adding a component, register its example in `src/entries.ts` and add a matching key to `e2e/rules.ts`. Each selector sets the maximum number of lines allowed for the sample copy. Use an empty object for media-only examples. A missing entry or selector fails the suite. Add component-specific alignment and spacing checks to `checks` in `e2e/gallery.spec.ts`. The [shared browser tests](../browser-tests/README.md) accept Playwright locators and can also check an opened popup or another app.

```ts
await assertLayout(dialog, { lines: { h2: 2, button: 1 } });
await centered(closeButton, closeButton.locator("svg"));
await aligned(dialog.locator("h2, p"), "left");
```

Use `ignore` only for a deliberate overlap inside the tested region. Keep interaction tests in `e2e/interactions.spec.ts`. The tests observe actual transition events and support reduced motion. Alignment and spacing checks allow one CSS pixel for rounding.

The gallery preview and Playwright both call `inspectLayout` from `src/layout.ts`. It returns the issue type, message, measured amount and viewport rectangle. Keep the function self-contained because Playwright serializes it into the browser. Share component rules between the gallery and tests. The plan rules use a 0.01 CSS pixel tolerance for overflow and collisions so the ruler can identify the first failing integer width.

Choose **Resize** in any Product or Marcom panel to drag the ruler. Hover or activate the width badge when its red dot appears to see the affected controls and measurements. Gray dots mark text wraps and red dots mark layout issues. Select a dot twice to compare adjacent widths. The search assumes each measured condition persists as the preview narrows. The live overlay measures the current width independently.

## Using components

Add `"@caelinsutch/ui": "workspace:*"` to the consuming app’s dependencies and run `bun install` from the root. The package exports TypeScript source. Enable the StyleX Vite plugin in the consuming app, using `@stylexjs/unplugin` from `catalog:ui`.

```tsx
import { Button, TextField } from "@caelinsutch/ui";

export function EmailForm() {
	return (
		<form data-theme="light">
			<TextField label="Email" name="email" type="email" required />
			<Button type="submit" variant="primary">
				Continue
			</Button>
		</form>
	);
}
```

The main entry imports the theme. Use `@caelinsutch/ui/theme.css` for the CSS variables alone or `@caelinsutch/ui/icons` for shared control icons. Set `data-theme="dark"` or `data-theme="light"` on the document or a subtree. The theme owns the color tokens and uses the original gallery webfonts from `gallery/_astro`. Keep these local WOFF2 files available when building the site and gallery. Use Newsreader for large headings and serif text, Helvetica Now Display for sans headings, Helvetica Now Text for copy and labels, and white on ink for primary actions (ink on white in dark mode). Use gold for accents. Links use deep gold on light surfaces and light gold on dark surfaces.

## Dependency versions

The root `package.json` defines four named Bun catalogs under `workspaces.catalogs`. Use `catalog:react` for React and its types, `catalog:ui` for component dependencies, `catalog:web` for Astro and Cloudflare, and `catalog:tooling` for shared development tools. React peer ranges describe compatibility. The catalog pins installed versions.

Change versions in the root catalog, run `bun install`, and keep the root `bun.lock` with the manifest changes. Verify a reproducible install with `bun install --frozen-lockfile`.

## Theme and lint rules

Define palette colors in the primitives section of `src/theme.css` and use semantic names in components. Put derived colors in the shared theme block so nested themes resolve them correctly. The gallery builds its spacing and radius scales from those definitions.

Use `--spacing-*` for fixed spacing, `--radius-*` for corners and `--duration-*` for interaction timing. Relative layout units, zero resets and computed geometry remain available. Keep a card’s outer radius equal to its inner radius plus inset and border width.

Run `bun run check:ox` and `bun run test` from the root. The StyleX and CSS checks share rules in `tools/oxlint/tokens.ts`. The checks cover static declarations, including nested StyleX states and Astro style blocks. Runtime-computed values still need browser review.

## Shared interaction patterns

Use the existing components for forms. When adding a new Base UI primitive, compose the StyleX helpers from `@caelinsutch/ui/patterns`. Keep dimensions specific to the component and put shared interaction rules in `src/patterns.ts`. Theme colors, focus outlines and reduced-motion timing live in `src/theme.css`.

| Pattern                                   | Used for                                                                                     |
| ----------------------------------------- | -------------------------------------------------------------------------------------------- |
| `fieldProps({ kind, invalid, disabled })` | Text labels, grouped inputs and select triggers. Set `kind` to `input`, `group` or `select`. |
| `menuProps()` and `optionClass`           | Select and combobox popups and options. Command results use the command variant.             |
| `iconActionProps()`                       | Inline actions such as the combobox trigger and stepper buttons.                             |
| `choiceClass` and `indicatorProps()`      | Checkboxes and radio indicators, including option cards.                                     |
| `interaction`                             | Composable typography, keyboard focus, selected state, disabled state and transitions.       |

Focus takes precedence over hover. An invalid field retains its error border and adds a separate outline on focus. Disabled fields suppress hover and focus styling. Keep the semantic state on the underlying Base UI control, including its accessible name and error description.

## Scroll fades

`ScrollFade` fades the top and bottom of a vertical scroll region only where content is clipped. Set a height or max-height to constrain the region. The default fade is 32px.

```tsx
import { ScrollFade } from "@caelinsutch/ui";

<ScrollFade as="nav" aria-label="Sections" style={{ maxHeight: 400 }} fadeSize={24}>
	{links}
</ScrollFade>;
```

For Base UI, use `<Autocomplete.List render={<ScrollFade />}>` to keep scrolling and focus on the list itself. For static HTML, add `data-scroll-fade="32"` to the scrolling element and call `attachScrollFade(element)` from `@caelinsutch/ui/scroll-fade`. It returns a cleanup function.

## Layout inspection

Use `InspectionTools` in a React app or hydrate it with `client:load` in Astro. Give each inspected region a unique ID. Keep the controls outside that region so they remain clickable while measuring.

```tsx
import { Grid, GridItem, InspectionTools } from "@caelinsutch/ui";

export function LayoutPreview() {
	return (
		<>
			<InspectionTools targetId="preview" />
			<section id="preview">
				<Grid>
					<GridItem span={4} compactSpan={4}>
						Sidebar
					</GridItem>
					<GridItem span={8} compactSpan={4}>
						Content
					</GridItem>
				</Grid>
			</section>
		</>
	);
}
```

- Grid uses 12 columns with a 16px gutter. Containers up to 620px use 4 columns with a 12px gutter. Set `--ui-grid-gutter` on the region to override spacing for both the grid and overlay. Use a wrapper without padding around the grid to match its edges.
- Specs measures on hover or keyboard focus. Click to pin, hold Option or Alt over another item to compare distances, and press Escape to clear. Shift selects the parent. Mark a custom group with `data-measure`. Orange shows dimensions, pink shows CSS padding and blue shows space around and between children.
- Pass `defaultGrid`, `defaultSpecs` or `onChange(mode, enabled)` to initialize or remember settings. Only the gallery writes settings to storage and the URL.

For a static page or a custom toolbar, import the DOM controller directly. The measuring code loads on first use. Call `dispose()` when removing the region.

```ts
import { createInspector } from "@caelinsutch/ui/inspection";

const region = document.getElementById("preview");
if (region) {
	const tools = createInspector(region);
	await tools.set("grid", true);
	await tools.set("specs", true);
	// In your page teardown or unmount handler
	window.addEventListener("astro:before-swap", () => tools.dispose(), { once: true });
}
```

## Gallery sources

Astro generates a static page for each entry in `src/entries.ts`. Colors is the homepage. Each entry also has a standalone page at `/dev/components/<slug>`. The original `?entry=<slug>` links still work. Cloudflare serves `dist` directly.

Edit the page shell in `src/pages/[...entry].astro`, navigation and search in `src/navigation.ts`, and examples in `src/Foundations.astro`, `src/CardEntries.tsx`, `src/FieldEntries.tsx`, `src/Icons.astro`, `src/gallery.tsx` and `src/marcom.tsx`. Static React specimens render at build time. Only interactive React demos listed in `src/Demo.tsx` hydrate. Search and mobile navigation load React when opened. The original export is archived in `gallery`. The build uses its font files but none of its compiled scripts, HTML or stylesheets.

Use the named `size` prop on shared icons. The gallery reads the same `iconSizes` scale from `@caelinsutch/ui/icons`.

| Size      | Pixels | Use                                             |
| --------- | ------ | ----------------------------------------------- |
| `mark`    | 12     | Checkbox and option indicators                  |
| `compact` | 14     | Chevrons (their default), pagination and badges |
| `inline`  | 16     | Text links, field messages and steppers         |
| `action`  | 20     | Standalone actions and toolbar icons (default)  |
| `status`  | 24     | Callouts                                        |
| `feature` | 40     | Illustrated steps                               |

The icon gallery loads [Streamline Flex](https://www.streamlinehq.com/discover/flex) on demand. Import control icons from `@caelinsutch/ui/icons`. Register new icons in `src/streamline.tsx`. The shared icon checks flag direct icon library imports, standalone symbol text, CSS content glyphs and inline SVGs. Mark genuine artwork with `data-artwork="logo"` or `data-artwork="illustration"`. The check, plus and chevrons in `src/streamline.tsx` come from Streamline Core. Both sets are by [Streamline](https://github.com/webalys-hq/streamline-vectors) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Gallery reel

Run `bun run --cwd packages/ui render:gallery` from the repo root with Node 24 and FFmpeg with libx264 installed. The [composition](./reel/gallery.mjs) uses the theme’s desktop type sizes and Reel’s beat grid. Rendering replaces the design-system MP4 and JPG in the web app.

Newsreader Regular (Latin) comes from @fontsource/newsreader 5.3.1 under the [SIL Open Font License](./fonts/Newsreader-OFL.txt).
