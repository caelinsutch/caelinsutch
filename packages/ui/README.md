# Caelin Design System

`@caelinsutch/ui` is the shared React 19 package for the Caelin design system. It provides StyleX styles, Base UI controls, theme tokens, Streamline icons and a gallery of 35 examples.

[Browse the design system](https://ui.caelinsutch.com). Run `bun run deploy:ui` from the repository root to publish only the gallery.

## Local development

Run these commands from the repository root with Bun.

```sh
bun install
bun run --cwd packages/ui dev
```

Open [the gallery](http://localhost:4477/dev/components). If port 4477 is busy, append `/dev/components` to the URL printed by Vite. The gallery runs as a built preview. After edits, run `bun run --cwd packages/ui build` and refresh the browser.

- `bun run test` checks the UI package with TypeScript.
- `bun run build` builds the gallery and the Astro app through Turborepo.
- `bun run lint` runs Cloudflare’s Oxlint preset, custom component rules and CSS checks across all workspaces. Use shared controls from `@caelinsutch/ui` in apps. Define raw color and type values in the UI theme, then reference their CSS variables in components.
- `bun run format:check` checks Oxfmt formatting. Run `bun run format` to apply it.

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

The main entry imports the theme. Use `@caelinsutch/ui/theme.css` for the CSS variables alone or `@caelinsutch/ui/icons` for shared control icons. Set `data-theme="dark"` or `data-theme="light"` on the document or a subtree. The theme owns the color tokens and uses the original gallery webfonts from `gallery/_astro`. Keep these local WOFF2 files available when building the site and gallery. Use Newsreader for large headings and serif text, Helvetica Now Display for sans headings, Helvetica Now Text for copy and labels, and ink on gold for primary actions. Links use deep gold on light surfaces and light gold on dark surfaces.

## Dependency versions

The root `package.json` defines four named Bun catalogs under `workspaces.catalogs`. Use `catalog:react` for React and its types, `catalog:ui` for component dependencies, `catalog:web` for Astro and Cloudflare, and `catalog:tooling` for shared development tools. React peer ranges describe compatibility. The catalog pins installed versions.

Change versions in the root catalog, run `bun install`, and keep the root `bun.lock` with the manifest changes. Verify a reproducible install with `bun install --frozen-lockfile`.

## Gallery sources

The gallery uses the exported shell and layout CSS. It mounts 22 local examples from `src/gallery.tsx`, including seven neutral marketing demos in `src/marcom.tsx`. The photography and silent slide show use samples from the archive. The testimonials are fictional.

The icon gallery loads [Streamline Flex](https://www.streamlinehq.com/discover/flex) on demand. Use individual imports from `@iconify-icons/streamline-flex` in components. The check, plus and chevrons in `src/streamline.tsx` come from Streamline Core. Both sets are by [Streamline](https://github.com/webalys-hq/streamline-vectors) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The other 13 entries use the original compiled examples. Source for several app-specific previews depends on workspace packages absent from this export. The original static export remains in `gallery`. Edit the branding in `gallery.mjs`. The generated `dist` directory is disposable.

## Gallery reel

Run `bun run --cwd packages/ui render:gallery` from the repo root with Node 24 and FFmpeg with libx264 installed. The [composition](./reel/gallery.mjs) uses the theme’s desktop type sizes and Reel’s beat grid. Rendering replaces the design-system MP4 and JPG in the web app.

Newsreader Regular (Latin) comes from @fontsource/newsreader 5.3.1 under the [SIL Open Font License](./fonts/Newsreader-OFL.txt).
