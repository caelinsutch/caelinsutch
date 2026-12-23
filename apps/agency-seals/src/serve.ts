#!/usr/bin/env bun

/**
 * Dev server for the seal grid.
 *
 * `bun run dev` serves apps/agency-seals/public, and maps /seals/* onto the asset
 * directory in packages/seals. That keeps one copy of every seal in the repo:
 * the grid reads the package rather than a duplicate under public/.
 */

import path from "node:path";
import { ASSET_DIR, ASSET_PREFIX, contentTypeFor, MANIFEST_FILE, PUBLIC_DIR } from "./paths.ts";

const PORT = Number(process.env.PORT ?? 5173);

/** Resolve a request path inside a root directory, refusing traversal. */
function resolveInside(root: string, relative: string): string | null {
	const resolved = path.resolve(root, relative.replace(/^\/+/, ""));
	if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) return null;
	return resolved;
}

/** Map one URL path to a file on disk, or null when it escapes or is unknown. */
function routeToFile(pathname: string): string | null {
	let decoded: string;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		return null;
	}

	if (decoded === `${ASSET_PREFIX}/manifest.json`) return MANIFEST_FILE;
	if (decoded.startsWith(`${ASSET_PREFIX}/`)) {
		return resolveInside(ASSET_DIR, decoded.slice(ASSET_PREFIX.length));
	}
	return resolveInside(PUBLIC_DIR, decoded === "/" ? "index.html" : decoded);
}

function parseUrl(raw: string): URL | null {
	try {
		return new URL(raw);
	} catch {
		return null;
	}
}

const server = Bun.serve({
	port: PORT,
	async fetch(request) {
		const url = parseUrl(request.url);
		if (url === null) return new Response("Bad request", { status: 400 });

		const filePath = routeToFile(url.pathname);
		if (filePath === null) return new Response("Forbidden", { status: 403 });

		const file = Bun.file(filePath);
		if (!(await file.exists())) return new Response("Not found", { status: 404 });

		return new Response(file, {
			headers: { "content-type": contentTypeFor(filePath), "cache-control": "no-cache" },
		});
	},
});

console.log(`Seal grid on http://localhost:${server.port}`);
