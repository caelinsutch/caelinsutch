/**
 * Agency identity, reduced to comparable words.
 *
 * The Federal Register roster lists the same body under several phrasings:
 * "Homeland Security Department" against "Department of Homeland Security",
 * "Personnel Management Office" against "Office of Personnel Management". Word
 * order and the filler words differ; the identity does not.
 *
 * Reducing a name to its distinctive words, sorted, gives a key that matches
 * across those phrasings. That key is what stops one agency from entering the set
 * twice under two slugs, with two different files.
 */

/** Words that carry no identity, so they must not drive a match. */
const STOPWORDS = new Set([
	"the",
	"of",
	"and",
	"for",
	"on",
	"in",
	"to",
	"a",
	"an",
	"united",
	"states",
	"u.s.",
	"us",
	"usa",
	"federal",
	"national",
	"office",
	"bureau",
	"department",
	"agency",
	"commission",
	"board",
	"council",
	"committee",
	"administration",
	"service",
	"services",
	"corporation",
	"authority",
	"system",
	"center",
	"centers",
	"institute",
	"seal",
	"logo",
	"emblem",
	"patch",
	"svg",
	"png",
	"jpg",
	"jpeg",
]);

/** Split a name into its distinctive words. */
export function tokens(value: string): string[] {
	return value
		.toLowerCase()
		.replace(/[^a-z0-9.\s-]/g, " ")
		.split(/[\s-]+/)
		.map((word) => word.replace(/\.$/, ""))
		.filter((word) => word.length > 1 && !STOPWORDS.has(word));
}

/** The comparable identity of an agency name. */
export function identityKey(name: string): string {
	// An explicit comparator, so the key does not depend on the default coercion.
	return [...new Set(tokens(name))].toSorted((a, b) => a.localeCompare(b)).join(" ");
}
