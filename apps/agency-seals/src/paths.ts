#!/usr/bin/env bun

/**
 * Where the grid reads from and writes to.
 *
 * The page is a single static HTML file. The seals live in another workspace
 * package, so both the dev server and the build map one URL prefix onto that
 * package's asset directory instead of copying files around during development.
 */

import path from "node:path";

export const APP_ROOT = path.resolve(import.meta.dir, "..");
export const REPO_ROOT = path.resolve(APP_ROOT, "../..");
export const PUBLIC_DIR = path.join(APP_ROOT, "public");
export const DIST_DIR = path.join(APP_ROOT, "dist");
export const SEALS_PACKAGE = path.join(REPO_ROOT, "packages/seals");
export const ASSET_DIR = path.join(SEALS_PACKAGE, "assets");
export const MANIFEST_FILE = path.join(SEALS_PACKAGE, "manifest.json");

/** URL prefix the page uses for both the manifest and the asset files. */
export const ASSET_PREFIX = "/seals";

export const CONTENT_TYPES: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".svg": "image/svg+xml",
	".json": "application/json; charset=utf-8",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".ico": "image/x-icon",
	".css": "text/css; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
};

export function contentTypeFor(filePath: string): string {
	return CONTENT_TYPES[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}
