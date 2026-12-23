/**
 * The shape of one seal source.
 *
 * This lives apart from sources.ts so the curated table and the generated
 * discovery table can both refer to it without importing each other.
 */

export type SealGroup =
	| "national"
	| "department"
	| "military"
	| "legislative"
	| "judicial"
	| "justice"
	| "intelligence"
	| "homeland"
	| "treasury"
	| "land"
	| "commerce"
	| "health"
	| "regulator"
	| "independent"
	// Agencies added by the discovery pass against the Federal Register roster.
	| "other";

export interface SealSource {
	/** Output file stem and public path stem. */
	readonly slug: string;
	/** The label the grid shows. */
	readonly name: string;
	/** Wikimedia Commons file title, without the "File:" prefix. */
	readonly file: string;
	/** Groups only order the tables for humans; they are not shipped as layout. */
	readonly group: SealGroup;
	/**
	 * A direct URL on the agency's own site, used instead of Commons.
	 *
	 * Commons has no free file for some active agencies. Their own site does, and a
	 * work of the federal government is public domain, so the mark is usable. When
	 * this is set, `file` carries a human readable title rather than a Commons one.
	 */
	readonly url?: string;
	/** What the mark is. Only set for an official source, where no title says so. */
	readonly kind?: "seal" | "logo" | "emblem";
}
