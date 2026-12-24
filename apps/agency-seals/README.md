# Agency Seals

[Explore 167 federal agencies](https://agency-seals.caelinsutch.com/). Drag to pan, scroll to zoom, or use Search agencies (⌘K or Ctrl K). Select a mark to inspect its source, download it or suggest an update. Suggestions open public issue drafts in the [original collection](https://github.com/caelinsutch/agency-seals/issues).

## Development

Install with `bun install` at the repository root. Run these commands from this directory.

- `bun run dev` serves the field at http://localhost:5173.
- `bun run build` copies the grid and assets into dist.
- `bun run deploy` builds and publishes the portfolio Worker.
- `bun run motion` uses Node 24, FFmpeg and the shared reel package to write an 8.2-second silent film to dist-motion. The gallery uses a smaller 640 × 360 encode and a poster from 2.85 seconds.

## Maintaining the collection

The grid reads the manifest and images from packages/seals. Run the following from packages/seals-fetcher. For a correction, check the agency’s own publication and the existing file’s provenance first. Use src/official.ts for government artwork or src/overrides.ts for Commons corrections. Avoid editing generated discovery results.

Run `bun run fetch` to regenerate the assets and manifest, then `bun run verify` to check the collection. Install librsvg and ImageMagick to enable the optional raster checks. Review diffs before publishing. Each mark has its own provenance and license in the manifest. This collection is unofficial.
