#!/usr/bin/env bun

/**
 * One command line entry point for the seal tooling.
 *
 * Every long task is resumable, because they all make one network call per
 * agency and the network is not reliable at that length. Each task appends a
 * record to a checkpoint under .cache/ as soon as it settles one agency, so a
 * timeout costs a rerun rather than the whole pass.
 *
 *   bun src/cli.ts fetch                  # settle every source, resuming
 *   bun src/cli.ts fetch --limit 20       # settle 20, then stop
 *   bun src/cli.ts fetch --only nasa      # settle one agency
 *   bun src/cli.ts fetch --restart        # ignore earlier progress
 *   bun src/cli.ts check                  # resolve without writing files
 *   bun src/cli.ts search "Peace Corps"   # list candidate Commons titles
 *   bun src/cli.ts discover --limit 50    # extend coverage, resuming
 *   bun src/cli.ts prune                  # delete assets no source claims
 *   bun src/cli.ts verify                 # prove the shipped set is usable
 */

import { Command, InvalidArgumentError } from "commander";
import { runDiscovery } from "./discover.ts";
import { runFetch, runPrune, runSearchCommand } from "./fetch.ts";
import { runVerify } from "./verify.ts";

function positiveInteger(value: string): number {
	const parsed = Number.parseInt(value, 10);
	if (!Number.isFinite(parsed) || parsed < 1) {
		throw new InvalidArgumentError("Expected a whole number of 1 or more.");
	}
	return parsed;
}

const program = new Command();

program
	.name("seals")
	.description("Fetch, extend, and verify the federal agency seal set.")
	.showHelpAfterError();

program
	.command("fetch")
	.description("Download any seal that is missing, then regenerate the manifest.")
	.option("--force", "re-download every seal, even one already on disk", false)
	.option("-l, --limit <count>", "settle at most this many seals in one run", positiveInteger)
	.option("--restart", "ignore earlier progress and settle every seal again", false)
	.option("--only <slug...>", "settle only these slugs")
	.action(async (options) => {
		await runFetch({
			mode: options.force === true ? "force" : "fetch",
			limit: options.limit ?? Number.POSITIVE_INFINITY,
			restart: options.restart === true,
			only: options.only ?? [],
		});
	});

program
	.command("check")
	.description("Resolve every source against Commons without writing any file.")
	.option("-l, --limit <count>", "check at most this many sources in one run", positiveInteger)
	.option("--restart", "ignore earlier progress and check every source again", false)
	.option("--only <slug...>", "check only these slugs")
	.action(async (options) => {
		await runFetch({
			mode: "check",
			limit: options.limit ?? Number.POSITIVE_INFINITY,
			restart: options.restart === true,
			only: options.only ?? [],
		});
	});

program
	.command("search")
	.description("List candidate Commons file titles for a query.")
	.argument("<query...>", "words to search for, such as: Peace Corps logo")
	.action(async (words: string[]) => {
		await runSearchCommand(words.join(" "));
	});

program
	.command("discover")
	.description("Find seals for agencies the curated table does not cover yet.")
	.option("-l, --limit <count>", "settle at most this many agencies in one run", positiveInteger)
	.option("--restart", "ignore earlier progress and search every agency again", false)
	.option("--refresh-roster", "re-download the Federal Register agency roster first", false)
	.action(async (options) => {
		await runDiscovery({
			limit: options.limit ?? Number.POSITIVE_INFINITY,
			restart: options.restart === true,
			refreshRoster: options.refreshRoster === true,
		});
	});

program
	.command("prune")
	.description("Delete asset files that no source claims any more.")
	.option("-n, --dry-run", "list the files without deleting them", false)
	.action(async (options) => {
		await runPrune({ dryRun: options.dryRun === true });
	});

program
	.command("verify")
	.description("Prove every seal is present, well formed, and not blank.")
	.action(async () => {
		await runVerify();
	});

await program.parseAsync(process.argv);
