/**
 * Where the seal set lives.
 *
 * Every path the fetcher writes is derived here, so a move inside the monorepo
 * is a one line change rather than a hunt through three scripts.
 */

import path from "node:path";

/** The @agency-seals/fetcher package root. */
export const FETCHER_ROOT = path.resolve(import.meta.dir, "..");

/** The monorepo root. */
export const REPO_ROOT = path.resolve(FETCHER_ROOT, "../..");

/** The @agency-seals/seals package, which owns the assets. */
export const SEALS_PACKAGE = path.join(REPO_ROOT, "packages/seals");

/** The asset files themselves, one per agency. */
export const ASSET_DIR = path.join(SEALS_PACKAGE, "assets");

/** Provenance for every asset: kind, Commons file, licence. */
export const MANIFEST_FILE = path.join(SEALS_PACKAGE, "manifest.json");

/** The generated typed list that the grid and other consumers import. */
export const LIST_FILE = path.join(SEALS_PACKAGE, "src/seals.generated.ts");

/** The proposal file that the discovery pass writes for human review. */
export const DISCOVERED_FILE = path.join(FETCHER_ROOT, "src/sources.discovered.ts");

/** Resumable progress files. Local state, so it stays out of git. */
export const CACHE_DIR = path.join(FETCHER_ROOT, ".cache");

/** The cached Federal Register agency roster. */
export const ROSTER_FILE = path.join(FETCHER_ROOT, "data/federal-register-agencies.json");

/** The public URL prefix the grid serves assets under. */
export const ASSET_URL_PREFIX = "/seals";

export function shortPath(target: string): string {
	return path.relative(REPO_ROOT, target);
}
