#!/usr/bin/env bun

/**
 * Discover seals for agencies that src/sources.ts does not cover yet.
 *
 * The curated table in sources.ts holds the agencies a human named. This script
 * closes the gap against the Federal Register agency list, which is the closest
 * thing to an official roster of federal agencies.
 *
 * For each uncovered agency it runs one Commons search, then scores the results
 * with a strict matcher: every distinctive word of the agency name must appear in
 * the file title, and the title must call itself a seal, emblem, or logo. A
 * loose matcher is what pairs "Department of the Army" with the Veterans Affairs
 * seal, so the scorer refuses anything it cannot justify.
 *
 * The output is a proposal file, src/sources.discovered.ts. Nothing is trusted
 * until `bun run verify` passes and a human has looked at the contact sheet.
 *
 * The pass is resumable. Every agency it settles is appended to a checkpoint, so
 * an interrupted run continues where it stopped instead of starting over. See
 * `bun src/cli.ts discover --help`.
 */

import { Checkpoint } from "./checkpoint.ts";
import { identityKey, tokens } from "./identity.ts";
import { searchCommonsFiles } from "./commons.ts";
import { DISCOVERED_FILE as OUT_FILE, ROSTER_FILE as ROSTER_CACHE, shortPath } from "./paths.ts";
import { DISCOVERED_SEAL_SOURCES } from "./sources.discovered.ts";
import { CURATED_SEAL_SOURCES } from "./sources.ts";

const FR_AGENCIES = "https://www.federalregister.gov/api/v1/agencies";

/**
 * Load the agency roster.
 *
 * The copy in data/ is committed on purpose. It makes a discovery run
 * reproducible, and it keeps the pass working when the network sits behind a TLS
 * proxy that the Federal Register certificate chain does not survive.
 */
async function loadRoster(refresh: boolean): Promise<readonly string[]> {
	const cache = Bun.file(ROSTER_CACHE);
	let raw: unknown;

	if (refresh || !(await cache.exists())) {
		const res = await fetch(FR_AGENCIES, {
			headers: { "User-Agent": "agency-seals/1.0 discovery" },
		});
		if (!res.ok) throw new Error(`Federal Register API returned ${res.status}`);
		raw = await res.json();
		await Bun.write(ROSTER_CACHE, `${JSON.stringify(raw, null, 2)}\n`);
		console.log(`Refreshed ${shortPath(ROSTER_CACHE)}.`);
	} else {
		raw = await cache.json();
	}

	if (!Array.isArray(raw)) throw new Error("The agency roster is not a list");
	return raw
		.map((agency: { name?: unknown }) => (typeof agency.name === "string" ? agency.name : ""))
		.filter((name: string) => name !== "");
}

// An agency needs at least one distinctive word. One is enough because the scorer
// is strict about extra words: the Federal Election Commission reduces to
// {election}, and only its own file title carries that word with nothing else.
const MIN_IDENTITY_TOKENS = 1;

/** Titles that name something other than the agency's own mark. */
const REJECT_PATTERNS = [
	/\bflag\b/i,
	/\bmedal\b/i,
	/\bbadge\b/i,
	/\bcoin\b/i,
	/\bpatch\b/i,
	/\binspector general\b/i,
	/\bformer\b/i,
	/\bold\b/i,
	/\bproposed\b/i,
	/\bunofficial\b/i,
	/\bfictional\b/i,
	/\breplica\b/i,
	/\bmap\b/i,
	/\bphoto\b/i,
	/\b1[6-9]\d\d\b/, // A year in the title means a historical variant.
	/\b20[01]\d\b/,
	/\(\d{4}/,
	/–|—/, // A date range dash, as in "(1915–1960)".
];

/** Words that mark a file as belonging to some other jurisdiction. */
const FOREIGN_TOKENS = new Set([
	"roc",
	"taiwan",
	"china",
	"chinese",
	"japan",
	"korea",
	"canada",
	"canadian",
	"mexico",
	"philippines",
	"india",
	"pakistan",
	"brazil",
	"israel",
	"russia",
	"county",
	"city",
	"township",
	"province",
	"municipal",
	"municipality",
	"alabama",
	"alaska",
	"arizona",
	"arkansas",
	"california",
	"colorado",
	"connecticut",
	"delaware",
	"florida",
	"georgia",
	"hawaii",
	"idaho",
	"illinois",
	"indiana",
	"iowa",
	"kansas",
	"kentucky",
	"louisiana",
	"maine",
	"maryland",
	"massachusetts",
	"michigan",
	"minnesota",
	"mississippi",
	"missouri",
	"montana",
	"nebraska",
	"nevada",
	"hampshire",
	"jersey",
	"mexico",
	"york",
	"carolina",
	"dakota",
	"ohio",
	"oklahoma",
	"oregon",
	"pennsylvania",
	"rhode",
	"tennessee",
	"texas",
	"utah",
	"vermont",
	"virginia",
	"washington",
	"wisconsin",
	"wyoming",
	"puerto",
	"guam",
	"museum",
	"school",
	"college",
	"academy",
	"church",
	"company",
	"bank",
]);

// The most extra words a title may carry beyond the agency name. A title with a
// pile of extra words is describing something else, such as a sub-unit or a
// different jurisdiction's body with a similar name.
const MAX_EXTRA_TOKENS = 3;

function slugify(name: string): string {
	return name
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 60);
}

function kindOf(title: string): "seal" | "emblem" | "logo" | null {
	const lower = title.toLowerCase();
	if (lower.includes("seal")) return "seal";
	if (lower.includes("emblem")) return "emblem";
	if (lower.includes("logo")) return "logo";
	return null;
}

/**
 * Turn a Commons file title into a display name.
 *
 * The Federal Register roster inverts names for sorting: "Personnel Management
 * Office", "Justice Programs Office". The Commons title carries the agency's own
 * phrasing, so it makes the better label.
 */
function displayNameFrom(title: string, fallback: string): string {
	let name = title.replace(/\.[a-z0-9]+$/i, "");
	name = name.replace(/^(seal|logo|emblem|patch)\s+of\s+(the\s+)?/i, "");
	name = name.replace(/\s+[-–]?\s*(seal|logo|emblem)(\s+\(.*\))?$/i, "");
	name = name.replace(/\s*\([^)]*\)\s*$/, "");
	name = name.replace(/\s+\d{4}$/, "");
	name = name.replace(/^US-|^U\.S\.-/, "");
	name = name.replace(/-/g, " ").replace(/\s+/g, " ").trim();
	// A stripped title can end up too short to identify the agency. Keep the
	// roster name in that case.
	return name.length < 6 ? fallback : name;
}

interface Candidate {
	readonly title: string;
	readonly kind: "seal" | "emblem" | "logo";
	readonly score: number;
}

/**
 * Score one Commons title against an agency name.
 *
 * Returns null when the title cannot be justified: a missing identity word, a
 * rejected pattern, or a mark type the script does not accept.
 */
function scoreTitle(title: string, agencyTokens: readonly string[]): Candidate | null {
	if (!/\.(svg|png|jpe?g)$/i.test(title)) return null;
	for (const pattern of REJECT_PATTERNS) {
		if (pattern.test(title)) return null;
	}
	const kind = kindOf(title);
	if (kind === null) return null;

	const titleTokens = new Set(tokens(title));
	if (agencyTokens.length === 0) return null;
	for (const token of agencyTokens) {
		if (!titleTokens.has(token)) return null;
	}

	// Reject a title whose extra words point at another jurisdiction or body,
	// unless the agency's own name carries that word too.
	const agencySet = new Set(agencyTokens);
	for (const token of titleTokens) {
		if (!agencySet.has(token) && FOREIGN_TOKENS.has(token)) return null;
	}

	const extra = titleTokens.size - agencyTokens.length;
	if (extra > MAX_EXTRA_TOKENS) return null;

	// A title with few extra words is more likely to be the agency's own mark.
	let score = 100 - Math.max(0, extra) * 8;
	if (kind === "seal") score += 30;
	if (kind === "emblem") score += 10;
	if (title.toLowerCase().endsWith(".svg")) score += 25;
	if (/^seal of /i.test(title)) score += 15;
	return { title, kind, score };
}

export interface DiscoverOptions {
	/** Stop after settling this many agencies in one run. */
	readonly limit: number;
	/** Re-download the Federal Register roster before starting. */
	readonly refreshRoster: boolean;
	/** Throw away earlier progress and search every agency again. */
	readonly restart: boolean;
}

/** One settled agency, kept in the checkpoint so a rerun can skip it. */
interface DiscoveryRecord {
	readonly key: string;
	readonly name: string;
	readonly file: string | null;
	readonly displayName: string | null;
	readonly kind: string | null;
	readonly score: number | null;
}

function parseRecord(value: unknown): DiscoveryRecord | null {
	if (typeof value !== "object" || value === null) return null;
	const raw = value as Record<string, unknown>;
	if (typeof raw.key !== "string" || typeof raw.name !== "string") return null;
	return {
		key: raw.key,
		name: raw.name,
		file: typeof raw.file === "string" ? raw.file : null,
		displayName: typeof raw.displayName === "string" ? raw.displayName : null,
		kind: typeof raw.kind === "string" ? raw.kind : null,
		score: typeof raw.score === "number" ? raw.score : null,
	};
}

function renderModule(records: readonly DiscoveryRecord[], searched: number): string {
	const hits = records.filter((record) => record.file !== null);
	// The display name is derived here, not when the record was written. The
	// Federal Register inverts names for sorting ("Justice Programs Office"), and
	// deriving at render time repairs records written before that was handled.
	const entries = hits
		.map((record) => {
			const name = displayNameFrom(record.file ?? "", record.displayName ?? record.name);
			return `  {\n    slug: ${JSON.stringify(record.key)},\n    name: ${JSON.stringify(name)},\n    file: ${JSON.stringify(record.file)},\n    group: "other",\n  },`;
		})
		.join("\n");

	return `// Generated by src/discover.ts, then reviewed by hand.
// These agencies come from the Federal Register roster. The discovery pass keeps a
// Commons file only when the title names the agency and calls itself a seal, an
// emblem, or a logo. Delete an entry if the contact sheet shows the wrong mark.
//
// ${hits.length} agencies kept, from ${searched} searched.

import type { SealSource } from "./types.ts";

export const DISCOVERED_SEAL_SOURCES: readonly SealSource[] = [
${entries}
];
`;
}

export async function runDiscovery(options: DiscoverOptions): Promise<void> {
	const names = await loadRoster(options.refreshRoster);

	const checkpoint = new Checkpoint<DiscoveryRecord>("discover");
	if (options.restart) await checkpoint.clear();
	const restored = await checkpoint.load(parseRecord);
	if (restored > 0) console.log(`Resuming: ${restored} agencies already settled.`);

	// The proposal file is the committed output of earlier passes. Seed the
	// checkpoint from it so a fresh clone, or a cleared cache, cannot drop agencies
	// that were already found and reviewed.
	if (restored === 0 && DISCOVERED_SEAL_SOURCES.length > 0) {
		for (const source of DISCOVERED_SEAL_SOURCES) {
			await checkpoint.put({
				key: source.slug,
				name: source.name,
				file: source.file,
				displayName: source.name,
				kind: null,
				score: null,
			});
		}
		console.log(`Seeded ${DISCOVERED_SEAL_SOURCES.length} agencies from the committed proposal.`);
	}

	// Coverage is tracked two ways, and the difference matters.
	//
	// By slug, to skip an agency the curated table already names. By Commons file,
	// to stop two roster entries from claiming the same artwork, which is how the
	// roster's duplicate phrasings ("Personnel Management Office") would otherwise
	// land twice.
	//
	// An earlier version also skipped an agency whose every identity word appeared
	// in some other name. That silently dropped real agencies: "Election Assistance
	// Commission" covered the word "election", so the Federal Election Commission
	// was never searched.
	const coveredSlugs = new Set<string>();
	const coveredIdentities = new Set<string>();
	const usedFiles = new Set<string>();
	for (const source of CURATED_SEAL_SOURCES) {
		coveredSlugs.add(source.slug);
		coveredIdentities.add(identityKey(source.name));
		usedFiles.add(source.file.toLowerCase());
	}
	for (const record of checkpoint.all()) {
		if (record.file === null) continue;
		coveredSlugs.add(record.key);
		coveredIdentities.add(identityKey(record.displayName ?? record.name));
		coveredIdentities.add(identityKey(record.name));
		usedFiles.add(record.file.toLowerCase());
	}

	let settledThisRun = 0;
	let searchFailures = 0;
	let searchAttempts = 0;

	for (const name of names) {
		if (settledThisRun >= options.limit) {
			console.log(`Stopping at the limit of ${options.limit}. Run again to continue.`);
			break;
		}
		const agencyTokens = tokens(name);
		if (agencyTokens.length < MIN_IDENTITY_TOKENS) continue;
		const slug = slugify(name);
		if (checkpoint.has(slug)) continue;
		if (coveredSlugs.has(slug)) continue;
		if (coveredIdentities.has(identityKey(name))) continue;

		searchAttempts += 1;
		let titles: string[];
		try {
			titles = await searchCommonsFiles(`${name} seal`, 20);
		} catch (error) {
			searchFailures += 1;
			const message = error instanceof Error ? error.message : String(error);
			console.warn(`!  ${name}: search failed (${message})`);
			// Stop early rather than burn through the roster while the network is bad.
			// The checkpoint holds everything settled so far.
			if (searchFailures >= 5 && searchFailures / searchAttempts > 0.5) {
				console.error("Too many search failures. Stopping; rerun to resume.");
				break;
			}
			continue;
		}

		const best = titles
			.map((title) => scoreTitle(title, agencyTokens))
			.filter((candidate): candidate is Candidate => candidate !== null)
			.filter((candidate) => !usedFiles.has(candidate.title.toLowerCase()))
			.toSorted((a, b) => b.score - a.score)[0];

		if (best === undefined) {
			await checkpoint.put({
				key: slug,
				name,
				file: null,
				displayName: null,
				kind: null,
				score: null,
			});
			settledThisRun += 1;
			continue;
		}

		await checkpoint.put({
			key: slug,
			name,
			file: best.title,
			displayName: displayNameFrom(best.title, name),
			kind: best.kind,
			score: best.score,
		});
		settledThisRun += 1;
		coveredSlugs.add(slug);
		coveredIdentities.add(identityKey(name));
		coveredIdentities.add(identityKey(displayNameFrom(best.title, name)));
		usedFiles.add(best.title.toLowerCase());
		console.log(`\u2713  ${name}  ->  ${best.title} (${best.score})`);
	}

	const records = checkpoint.all();
	const hits = records.filter((record) => record.file !== null);
	await Bun.write(OUT_FILE, renderModule(records, records.length));

	console.log(`\nSettled ${records.length} agencies in total, ${settledThisRun} this run.`);
	console.log(`Kept ${hits.length}. Wrote ${shortPath(OUT_FILE)}.`);
	console.log(`Progress file: ${shortPath(checkpoint.path)}`);
}
