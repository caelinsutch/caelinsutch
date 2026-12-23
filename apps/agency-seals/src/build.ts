#!/usr/bin/env bun

/**
 * Build a static bundle of the grid.
 *
 * The result is a plain directory: index.html plus seals/, ready for any static
 * host. There is no bundler, because the page is one HTML file with an inline
 * module. Copying is the whole build.
 */

import { mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { ASSET_DIR, ASSET_PREFIX, DIST_DIR, MANIFEST_FILE, PUBLIC_DIR } from "./paths.ts";

async function copyFile(from: string, to: string): Promise<number> {
	const file = Bun.file(from);
	await Bun.write(to, file);
	return file.size;
}

async function main(): Promise<void> {
	await rm(DIST_DIR, { recursive: true, force: true });
	const assetOut = path.join(DIST_DIR, ASSET_PREFIX.replace(/^\//, ""));
	await mkdir(assetOut, { recursive: true });

	let bytes = 0;
	let count = 0;

	for (const name of await readdir(PUBLIC_DIR)) {
		bytes += await copyFile(path.join(PUBLIC_DIR, name), path.join(DIST_DIR, name));
		count += 1;
	}

	bytes += await copyFile(MANIFEST_FILE, path.join(assetOut, "manifest.json"));
	count += 1;

	for (const name of await readdir(ASSET_DIR)) {
		bytes += await copyFile(path.join(ASSET_DIR, name), path.join(assetOut, name));
		count += 1;
	}

	const megabytes = (bytes / 1024 / 1024).toFixed(1);
	console.log(`Built ${count} files, ${megabytes} MB, into apps/agency-seals/dist.`);
}

await main();
