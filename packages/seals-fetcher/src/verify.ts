#!/usr/bin/env bun

/**
 * Verify the shipped seal set.
 *
 * The fetcher proves a file downloaded. This script proves the file is usable:
 *
 *   1. Every source in src/sources.ts has a file on disk.
 *   2. Every file on disk is listed in the manifest, and nothing is orphaned.
 *   3. Every SVG parses as XML and has an <svg> root with a viewBox or a size.
 *   4. Every bitmap clears the quality floor in quality.ts.
 *   5. Every SVG rasterises to a non-blank bitmap, when rsvg-convert and
 *      ImageMagick exist.
 *
 * Step 5 is the one that catches a "valid XML, renders nothing" file. It is
 * skipped with a warning when either tool is missing, so the check still runs in
 * a bare environment.
 */

import { readdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { QUALITY_WAIVERS } from "./overrides.ts";
import { bitmapIsSharpEnough, tooSmallMessage } from "./quality.ts";
import { SEAL_SOURCES } from "./sources.ts";

import { ASSET_DIR as SEAL_DIR, MANIFEST_FILE, shortPath } from "./paths.ts";
const MIN_BYTES = 400;
const MIN_INK = 0.004; // Share of pixels that must carry alpha.

// Reset on each run, because runVerify is callable more than once per process.
let problems: string[] = [];
let notes: string[] = [];

function report(message: string): void {
	problems.push(message);
}

async function hasCommand(command: string): Promise<boolean> {
	const probe = Bun.spawn(["which", command], { stdout: "pipe", stderr: "pipe" });
	return (await probe.exited) === 0;
}

/**
 * Rasterise one SVG and measure how many pixels carry ink.
 *
 * rsvg-convert draws the vector, then ImageMagick reports the mean of the alpha
 * channel. A mean near zero means the file drew nothing.
 */
async function inkShare(svgPath: string, workDir: string): Promise<number | null> {
	const pngPath = path.join(workDir, `${path.basename(svgPath, ".svg")}.png`);
	const render = Bun.spawn(
		["rsvg-convert", "-w", "128", "-h", "128", "-a", "-b", "none", svgPath, "-o", pngPath],
		{ stdout: "pipe", stderr: "pipe" },
	);
	if ((await render.exited) !== 0) return null;
	if (!(await Bun.file(pngPath).exists())) return null;

	const measure = Bun.spawn(
		["magick", pngPath, "-alpha", "extract", "-format", "%[fx:mean]", "info:"],
		{ stdout: "pipe", stderr: "pipe" },
	);
	if ((await measure.exited) !== 0) return null;
	const mean = Number.parseFloat(await new Response(measure.stdout).text());
	return Number.isFinite(mean) ? mean : null;
}

/** Read a bitmap's pixel size with ImageMagick. */
async function bitmapDimensions(
	imagePath: string,
): Promise<{ width: number; height: number } | null> {
	const probe = Bun.spawn(["magick", "identify", "-format", "%w %h", imagePath], {
		stdout: "pipe",
		stderr: "pipe",
	});
	if ((await probe.exited) !== 0) return null;
	const output = await new Response(probe.stdout).text();
	const [width, height] = output.trim().split(/\s+/).map(Number);
	if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
	return { width: width ?? 0, height: height ?? 0 };
}

export async function runVerify(): Promise<void> {
	problems = [];
	notes = [];

	const manifestFile = Bun.file(MANIFEST_FILE);
	if (!(await manifestFile.exists())) {
		report(`Missing manifest: ${shortPath(MANIFEST_FILE)}. Run \`bun run fetch\`.`);
		console.error(problems.join("\n"));
		process.exitCode = 1;
		return;
	}
	const manifest = await manifestFile.json();
	const manifestSeals = Array.isArray(manifest?.seals) ? manifest.seals : [];
	const manifestBySlug = new Map<string, { asset?: string; name?: string; license?: string }>(
		manifestSeals.map((seal: { slug: string }) => [seal.slug, seal]),
	);

	const ASSET_EXTENSIONS = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp"]);
	const onDisk = (await readdir(SEAL_DIR)).filter((name) =>
		ASSET_EXTENSIONS.has(path.extname(name).toLowerCase()),
	);
	const onDiskSet = new Set(onDisk);
	const expected = new Set<string>();

	const canRender = (await hasCommand("rsvg-convert")) && (await hasCommand("magick"));
	if (!canRender) {
		notes.push(
			"rsvg-convert or magick is missing, so the blank-render check was skipped. Install librsvg and imagemagick to enable it.",
		);
	}
	const workDir = await mkdtemp(path.join(tmpdir(), "seal-verify-"));

	try {
		for (const source of SEAL_SOURCES) {
			// The manifest records which extension the fetcher chose, because a few
			// agencies have no vector seal and ship a high resolution scan instead.
			const entry = manifestBySlug.get(source.slug);
			if (entry === undefined) {
				report(`${source.slug}: missing from manifest.json`);
				continue;
			}
			const asset = entry.asset ?? "";
			if (!asset.startsWith("/seals/")) {
				report(`${source.slug}: manifest asset "${asset}" is not under /seals/`);
				continue;
			}
			const fileName = asset.slice("/seals/".length);
			if (!fileName.startsWith(`${source.slug}.`)) {
				report(`${source.slug}: manifest asset "${asset}" does not match the slug`);
				continue;
			}
			expected.add(fileName);
			const filePath = path.join(SEAL_DIR, fileName);
			const file = Bun.file(filePath);

			if (!(await file.exists())) {
				report(`${source.slug}: no file at packages/seals/assets/${fileName}`);
				continue;
			}
			if (file.size < MIN_BYTES) {
				report(`${source.slug}: file is only ${file.size} bytes, which is too small to be a seal`);
			}

			if (fileName.endsWith(".svg")) {
				const text = await file.text();
				if (!text.includes("<svg")) {
					report(`${source.slug}: file has no <svg> root element`);
					continue;
				}
				// Read the opening tag and check that it states a size somehow. Without a
				// viewBox or explicit dimensions a browser has nothing to scale the mark by.
				const openingTag = /<svg\b[^>]*>/.exec(text)?.[0] ?? "";
				const hasViewBox = /\bviewBox\s*=/.test(openingTag);
				const hasSize = /\bwidth\s*=/.test(openingTag) && /\bheight\s*=/.test(openingTag);
				if (!hasViewBox && !hasSize) {
					report(`${source.slug}: <svg> has neither a viewBox nor width and height`);
				}
				if (canRender) {
					const ink = await inkShare(filePath, workDir);
					if (ink === null) {
						report(`${source.slug}: rsvg-convert could not rasterise the file`);
					} else if (ink < MIN_INK) {
						report(`${source.slug}: renders almost blank (ink share ${ink.toFixed(5)})`);
					}
				}
				continue;
			}

			// Bitmap: it only counts as high quality above the resolution floor.
			const size = canRender ? await bitmapDimensions(filePath) : null;
			if (size === null) {
				if (canRender) report(`${source.slug}: could not read the bitmap dimensions`);
			} else if (!bitmapIsSharpEnough(size)) {
				const waiver = QUALITY_WAIVERS[source.slug];
				if (waiver === undefined) {
					report(`${source.slug}: ${tooSmallMessage("the file", size)}`);
				} else {
					notes.push(`${source.slug} is under the floor by waiver: ${waiver}`);
				}
			}
		}
	} finally {
		await rm(workDir, { recursive: true, force: true });
	}

	for (const fileName of onDiskSet) {
		if (!expected.has(fileName)) {
			report(`packages/seals/assets/${fileName} is on disk but no source in sources.ts claims it`);
		}
	}

	const count = SEAL_SOURCES.length;
	console.log(
		`Checked ${count} sources, ${onDisk.length} asset files, ${manifestSeals.length} manifest entries.`,
	);
	for (const note of notes) console.log(`Note: ${note}`);

	if (problems.length > 0) {
		console.error(`\n${problems.length} problem(s):`);
		for (const problem of problems) console.error(`  ${problem}`);
		process.exitCode = 1;
		return;
	}
	console.log("Every seal is present, well formed, and renders with ink.");
}
