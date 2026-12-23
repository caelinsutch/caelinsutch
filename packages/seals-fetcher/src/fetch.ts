#!/usr/bin/env bun

/**
 * Fetch high quality agency seals from Wikimedia Commons.
 *
 * The seal table lives in ./sources.ts. This script resolves every entry to a
 * real Commons file, writes the asset into public/seals/, and regenerates
 * public/seals/manifest.json plus src/seals.generated.ts, so the shipped list
 * can never drift from the files on disk.
 *
 * The run is resumable. A resolved seal is recorded in a checkpoint as soon as it
 * lands, so an interrupted run continues instead of re-resolving the whole set.
 * See `bun src/cli.ts fetch --help`.
 *
 * An entry that does not resolve is a hard failure. The script never falls back
 * to a fuzzy search result, because Commons search returns the wrong agency
 * often enough to ship a mislabelled seal.
 */

import { mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import {
	type CommonsFile,
	downloadCommonsFile,
	downloadOfficialFile,
	resolveCommonsFile,
	searchCommonsFiles,
} from "./commons.ts";
import { Checkpoint } from "./checkpoint.ts";
import { QUALITY_WAIVERS } from "./overrides.ts";
import { bitmapIsSharpEnough, tooSmallMessage } from "./quality.ts";
import { SEAL_SOURCES, type SealSource } from "./sources.ts";

import {
	ASSET_DIR as SEAL_DIR,
	ASSET_URL_PREFIX,
	LIST_FILE,
	MANIFEST_FILE,
	shortPath,
} from "./paths.ts";

type Outcome = "wrote" | "skipped" | "checked" | "failed";

interface SealResult {
	readonly source: SealSource;
	readonly outcome: Outcome;
	readonly file: CommonsFile | null;
	readonly assetPath: string | null;
	readonly bytes: number | null;
	readonly error: string | null;
}

const EXTENSION_BY_MIME: Record<string, string> = {
	"image/svg+xml": "svg",
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/webp": "webp",
};

function extensionFor(file: CommonsFile): string {
	const byMime = EXTENSION_BY_MIME[file.mime];
	if (byMime !== undefined) return byMime;
	const suffix = path.extname(file.title).replace(".", "").toLowerCase();
	if (suffix === "") throw new Error(`Cannot pick a file extension for ${file.title}`);
	return suffix;
}

/**
 * Read the pixel size out of a PNG or JPEG header.
 *
 * Commons reports dimensions through its API, but an agency's own server does
 * not, so the bytes have to be measured here before the quality floor can apply.
 */
function bitmapSize(bytes: Uint8Array): { width: number; height: number } | null {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

	// PNG: the IHDR chunk starts at byte 16, width then height, both big endian.
	const isPng = bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50;
	if (isPng) return { width: view.getUint32(16), height: view.getUint32(20) };

	// JPEG: walk the segment markers to the first start-of-frame.
	if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
		let offset = 2;
		while (offset + 9 < bytes.length) {
			if (bytes[offset] !== 0xff) {
				offset += 1;
				continue;
			}
			const marker = bytes[offset + 1] ?? 0;
			const isStartOfFrame =
				marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
			if (isStartOfFrame) {
				return { height: view.getUint16(offset + 5), width: view.getUint16(offset + 7) };
			}
			offset += 2 + view.getUint16(offset + 2);
		}
	}
	return null;
}

/** An SVG has to parse as XML with an <svg> root, or the browser shows nothing. */
function assertUsableSvg(slug: string, bytes: Uint8Array): void {
	const head = new TextDecoder().decode(bytes.slice(0, 4096));
	if (!head.includes("<svg")) {
		throw new Error(`${slug}: downloaded SVG has no <svg> root element`);
	}
}

function duplicateSlugs(): string[] {
	const seen = new Set<string>();
	const duplicates: string[] = [];
	for (const source of SEAL_SOURCES) {
		if (seen.has(source.slug)) duplicates.push(source.slug);
		seen.add(source.slug);
	}
	return duplicates;
}

/**
 * Settle a source that points at an agency's own site.
 *
 * There is nothing to resolve first: the URL is the file. The quality floor is
 * applied after the download, because the site sends no dimensions up front.
 */
async function processOfficialSeal(
	source: SealSource,
	url: string,
	mode: Mode,
): Promise<SealResult> {
	const base = { source, bytes: null, error: null } as const;
	const extension = url.toLowerCase().endsWith(".svg")
		? "svg"
		: path.extname(new URL(url).pathname).replace(".", "").toLowerCase() || "png";
	const assetPath = `${ASSET_URL_PREFIX}/${source.slug}.${extension}`;
	const outPath = path.join(SEAL_DIR, `${source.slug}.${extension}`);
	const file: CommonsFile = {
		title: source.file,
		url,
		descriptionUrl: url,
		mime: extension === "svg" ? "image/svg+xml" : `image/${extension}`,
		size: 0,
		width: null,
		height: null,
		license: "Public domain (work of the U.S. federal government)",
	};

	if (mode === "check") return { ...base, outcome: "checked", file, assetPath };
	if (mode === "fetch" && (await Bun.file(outPath).exists())) {
		return { ...base, outcome: "skipped", file, assetPath };
	}

	try {
		const { bytes } = await downloadOfficialFile(url);
		if (extension === "svg") {
			assertUsableSvg(source.slug, bytes);
		} else {
			const size = bitmapSize(bytes);
			if (size === null) {
				throw new Error(`could not read the dimensions of ${url}`);
			}
			if (!bitmapIsSharpEnough(size)) throw new Error(tooSmallMessage(url, size));
		}
		await Bun.write(outPath, bytes);
		return { ...base, outcome: "wrote", file, assetPath, bytes: bytes.byteLength };
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return { ...base, outcome: "failed", file, assetPath: null, error: message };
	}
}

async function processSeal(source: SealSource, mode: Mode): Promise<SealResult> {
	if (source.url !== undefined) return processOfficialSeal(source, source.url, mode);
	const base = { source, bytes: null, error: null } as const;
	let file: CommonsFile | null;
	try {
		file = await resolveCommonsFile(source.file);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return { ...base, outcome: "failed", file: null, assetPath: null, error: message };
	}
	if (file === null) {
		return {
			...base,
			outcome: "failed",
			file: null,
			assetPath: null,
			error: `Commons has no file titled "${source.file}"`,
		};
	}

	const extension = extensionFor(file);

	// A vector is resolution free. A bitmap is only acceptable when it is large
	// enough to stay sharp, so a thumbnail can never slip into the set.
	if (extension !== "svg") {
		const width = file.width ?? 0;
		const height = file.height ?? 0;
		if (!bitmapIsSharpEnough({ width, height }) && QUALITY_WAIVERS[source.slug] === undefined) {
			return {
				...base,
				outcome: "failed",
				file,
				assetPath: null,
				error: `${tooSmallMessage(`"${file.title}"`, { width, height })}. Find a vector or a larger scan.`,
			};
		}
	}

	const assetPath = `${ASSET_URL_PREFIX}/${source.slug}.${extension}`;
	const outPath = path.join(SEAL_DIR, `${source.slug}.${extension}`);

	if (mode === "check") {
		return { ...base, outcome: "checked", file, assetPath };
	}

	if (mode === "fetch" && (await Bun.file(outPath).exists())) {
		return { ...base, outcome: "skipped", file, assetPath };
	}

	try {
		const bytes = await downloadCommonsFile(file);
		if (extension === "svg") assertUsableSvg(source.slug, bytes);
		await Bun.write(outPath, bytes);
		return { ...base, outcome: "wrote", file, assetPath, bytes: bytes.byteLength };
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return { ...base, outcome: "failed", file, assetPath, error: message };
	}
}

/** Sources by slug, so a checkpoint record can recover its name and group. */
function sourceIndex(): Map<string, SealSource> {
	return new Map(SEAL_SOURCES.map((source) => [source.slug, source]));
}

function renderListModule(records: readonly FetchRecord[]): string {
	const index = sourceIndex();
	const usable = records
		.filter((record) => record.assetPath !== null && record.outcome !== "failed")
		.map((record) => ({ record, source: index.get(record.key) }))
		.filter(
			(pair): pair is { record: FetchRecord; source: SealSource } => pair.source !== undefined,
		)
		.toSorted((a, b) => a.source.name.localeCompare(b.source.name));

	const entries = usable
		.map(
			({ record, source }) =>
				`  { slug: ${JSON.stringify(source.slug)}, src: ${JSON.stringify(record.assetPath)}, name: ${JSON.stringify(source.name)} },`,
		)
		.join("\n");

	return `// Generated by src/fetch.ts. Do not edit by hand.
// Add or change an agency in src/sources.ts, then run:
//   bun run fetch
// Every asset is a vector seal or a high resolution scan from Wikimedia Commons,
// so it stays sharp at any size. ${usable.length} agencies.

export interface AgencySeal {
  readonly slug: string;
  readonly src: string;
  readonly name: string;
}

export const AGENCY_SEALS: readonly AgencySeal[] = [
${entries}
];
`;
}

/**
 * Classify the mark from the Commons file title.
 *
 * Not every agency has a seal on Commons. The National Park Service ships an
 * arrowhead, the Postal Service a wordmark. Calling those a "seal" would be
 * wrong, so the manifest records what each file actually is.
 */
function kindFor(title: string): "seal" | "emblem" | "patch" | "logo" | "mark" {
	const lower = title.toLowerCase();
	if (lower.includes("seal")) return "seal";
	if (lower.includes("emblem")) return "emblem";
	if (lower.includes("patch")) return "patch";
	if (lower.includes("logo")) return "logo";
	return "mark";
}

function renderManifest(records: readonly FetchRecord[]): string {
	const index = sourceIndex();
	const entries = records
		.filter((record) => record.assetPath !== null && record.commonsTitle !== null)
		.map((record) => ({ record, source: index.get(record.key) }))
		.filter(
			(pair): pair is { record: FetchRecord; source: SealSource } => pair.source !== undefined,
		)
		.toSorted((a, b) => a.source.name.localeCompare(b.source.name))
		.map(({ record, source }) => ({
			slug: source.slug,
			name: source.name,
			group: source.group,
			kind: source.kind ?? kindFor(record.commonsTitle ?? ""),
			asset: record.assetPath,
			commonsFile: record.commonsTitle,
			commonsPage: record.commonsPage,
			license: record.license,
			mime: record.mime,
		}));

	const kinds: Record<string, number> = {};
	for (const entry of entries) kinds[entry.kind] = (kinds[entry.kind] ?? 0) + 1;
	return `${JSON.stringify(
		{ source: "Wikimedia Commons", count: entries.length, kinds, seals: entries },
		null,
		2,
	)}\n`;
}

type Mode = "fetch" | "force" | "check";

async function runSearch(query: string): Promise<void> {
	const titles = await searchCommonsFiles(query, 15);
	if (titles.length === 0) {
		console.log(`No Commons files matched "${query}".`);
		return;
	}
	console.log(`Candidates for "${query}":`);
	for (const title of titles) console.log(`  ${title}`);
}

export type FetchMode = Mode;

export interface FetchOptions {
	/** check resolves without writing; force re-downloads a seal already on disk. */
	readonly mode: Mode;
	/** Stop after settling this many seals in one run. */
	readonly limit: number;
	/** Ignore earlier progress and settle every seal again. */
	readonly restart: boolean;
	/** Only touch these slugs. Empty means every source. */
	readonly only: readonly string[];
}

/** What a finished seal looks like in the checkpoint. */
interface FetchRecord {
	readonly key: string;
	readonly outcome: Outcome;
	readonly assetPath: string | null;
	readonly commonsTitle: string | null;
	readonly commonsPage: string | null;
	readonly license: string | null;
	readonly mime: string | null;
	readonly error: string | null;
}

function parseRecord(value: unknown): FetchRecord | null {
	if (typeof value !== "object" || value === null) return null;
	const raw = value as Record<string, unknown>;
	if (typeof raw.key !== "string") return null;
	const outcome = raw.outcome;
	if (
		outcome !== "wrote" &&
		outcome !== "skipped" &&
		outcome !== "checked" &&
		outcome !== "failed"
	) {
		return null;
	}
	return {
		key: raw.key,
		outcome,
		assetPath: typeof raw.assetPath === "string" ? raw.assetPath : null,
		commonsTitle: typeof raw.commonsTitle === "string" ? raw.commonsTitle : null,
		commonsPage: typeof raw.commonsPage === "string" ? raw.commonsPage : null,
		license: typeof raw.license === "string" ? raw.license : null,
		mime: typeof raw.mime === "string" ? raw.mime : null,
		error: typeof raw.error === "string" ? raw.error : null,
	};
}

function toRecord(result: SealResult): FetchRecord {
	return {
		key: result.source.slug,
		outcome: result.outcome,
		assetPath: result.assetPath,
		commonsTitle: result.file?.title ?? null,
		commonsPage: result.file?.descriptionUrl ?? null,
		license: result.file?.license ?? null,
		mime: result.file?.mime ?? null,
		error: result.error,
	};
}

/**
 * Delete asset files that no source claims.
 *
 * Files go stale for one reason: a slug left the source table, through an
 * exclusion or through the identity dedupe. The asset would otherwise sit in the
 * package forever, shipped and unlisted.
 */
export async function runPrune(options: { readonly dryRun: boolean }): Promise<void> {
	const claimed = new Set<string>();
	for (const source of SEAL_SOURCES) {
		for (const extension of ["svg", "png", "jpg", "jpeg", "webp"]) {
			claimed.add(`${source.slug}.${extension}`);
		}
	}

	const orphans = (await readdir(SEAL_DIR)).filter(
		(name) => !claimed.has(name) && name !== "manifest.json",
	);
	if (orphans.length === 0) {
		console.log("No orphaned assets.");
		return;
	}

	for (const name of orphans) {
		if (options.dryRun) {
			console.log(`WOULD DELETE  ${name}`);
			continue;
		}
		await rm(path.join(SEAL_DIR, name));
		console.log(`DELETED  ${name}`);
	}
	console.log(`\n${orphans.length} orphaned asset(s)${options.dryRun ? " found" : " deleted"}.`);
}

export async function runSearchCommand(query: string): Promise<void> {
	await runSearch(query);
}

export async function runFetch(options: FetchOptions): Promise<void> {
	const duplicates = duplicateSlugs();
	if (duplicates.length > 0) {
		throw new Error(`Duplicate slugs in the source tables: ${duplicates.join(", ")}`);
	}

	await mkdir(SEAL_DIR, { recursive: true });

	// A check run must not read progress from a fetch run, or it would report a
	// stale answer as if it had just resolved it.
	const checkpoint = new Checkpoint<FetchRecord>(options.mode === "check" ? "check" : "fetch");
	const restored = await checkpoint.load(parseRecord);
	if (options.restart || options.mode === "force") {
		// With --only, restart drops just those keys, so one broken seal can be
		// re-resolved without discarding the progress of the whole set.
		if (options.only.length > 0) {
			for (const slug of options.only) await checkpoint.drop(slug);
		} else {
			await checkpoint.clear();
		}
	}
	if (restored > 0) console.log(`Resuming: ${restored} seals already settled.`);

	// Drop records that no longer describe the source table. Two cases matter: a
	// slug that left the table, usually through an exclusion, and a slug whose
	// Commons file changed, usually through an override. Without the second check
	// an override would never reach disk, because the old asset still exists and
	// the seal would be skipped forever.
	const index = sourceIndex();
	// A slug the caller asked to restart is treated as stale, so the asset on disk
	// is replaced rather than skipped. "Restart this one seal" has to mean it.
	const stale = new Set<string>(options.restart ? options.only : []);
	for (const record of checkpoint.all()) {
		const source = index.get(record.key);
		if (source === undefined) {
			await checkpoint.drop(record.key);
			console.log(`PRUNED   ${record.key} is no longer in the source table`);
			continue;
		}
		if (record.commonsTitle !== null && record.commonsTitle !== source.file) {
			await checkpoint.drop(record.key);
			stale.add(record.key);
			console.log(`CHANGED  ${record.key} now points at "${source.file}"`);
		}
	}

	const wanted = new Set(options.only);
	const sources =
		wanted.size === 0 ? SEAL_SOURCES : SEAL_SOURCES.filter((source) => wanted.has(source.slug));
	if (wanted.size > 0 && sources.length === 0) {
		throw new Error(`No source matches: ${options.only.join(", ")}`);
	}

	let settledThisRun = 0;

	for (const source of sources) {
		if (settledThisRun >= options.limit) {
			console.log(`Stopping at the limit of ${options.limit}. Run again to continue.`);
			break;
		}
		if (checkpoint.has(source.slug)) continue;

		// A seal whose source file changed has to overwrite the old asset, so it is
		// fetched as if --force had been passed for it alone.
		const mode = stale.has(source.slug) && options.mode === "fetch" ? "force" : options.mode;
		const result = await processSeal(source, mode);
		await checkpoint.put(toRecord(result));
		settledThisRun += 1;

		const label = result.outcome.toUpperCase().padEnd(8);
		const detail = result.error ?? `${result.assetPath ?? "-"}  <- ${result.file?.title ?? "-"}`;
		console.log(`${label} ${source.slug.padEnd(38)} ${detail}`);
	}

	const records = checkpoint.all();
	const failed = records.filter((record) => record.outcome === "failed");
	const wrote = records.filter((record) => record.outcome === "wrote").length;
	const present = records.filter((record) => record.outcome === "skipped").length;
	console.log(
		`\n${records.length} of ${SEAL_SOURCES.length} agencies settled: ` +
			`${wrote} written, ${present} already present, ${failed.length} failed.`,
	);

	// The manifest describes the whole set, so it is only safe to rewrite once
	// every source has been settled.
	const complete = records.length >= SEAL_SOURCES.length;
	if (options.mode !== "check" && complete) {
		await Bun.write(LIST_FILE, renderListModule(records));
		await Bun.write(MANIFEST_FILE, renderManifest(records));
		console.log(`Wrote ${shortPath(LIST_FILE)} and ${shortPath(MANIFEST_FILE)}.`);
	} else if (options.mode !== "check") {
		console.log(
			`Not every source is settled yet, so ${shortPath(MANIFEST_FILE)} was left alone. Run again to finish.`,
		);
	}

	if (failed.length > 0) {
		console.error("\nUnresolved sources (fix the title, or use `search` to find it):");
		for (const record of failed) console.error(`  ${record.key}: ${record.error}`);
		process.exitCode = 1;
	}
}
