/**
 * Human decisions that sit on top of the generated discovery proposal.
 *
 * The discovery pass picks the best file its scorer can justify. Sometimes a
 * better file exists under a name the scorer cannot connect to the agency, and
 * sometimes no acceptable file exists at all. Both cases need a human, and both
 * have to survive the next regeneration of sources.discovered.ts, so they live
 * here rather than as edits to a generated file.
 */

/**
 * Replace the file the discovery pass chose.
 *
 * Every entry here was checked by eye. Most swap a small bitmap for a vector the
 * scorer missed because the Commons title is an abbreviation.
 */
export const SOURCE_OVERRIDES: Readonly<Record<string, string>> = {
	// The scorer found a 212x110 PNG. This is the same logo as a vector.
	"energy-information-administration": "Energy Information Administration logo.svg",
	// A 349x322 JPEG, replaced by the 2014 vector redraw.
	"executive-office-of-the-president":
		"Seal of the Executive Office of the President of the United States 2014.svg",
	// "US-FFIEC-Logo" does not contain the council's words, so the scorer skipped it.
	"federal-financial-institutions-examination-council": "US-FFIEC-Logo.svg",
	// A 96x97 PNG, replaced by the vector seal.
	"financial-crimes-enforcement-network": "US-FinancialCrimesEnforcementNetwork-Seal.svg",
	// A 100x99 PNG, replaced by the vector seal filed under the OJP initials.
	"justice-programs-office": "OJP-seal.svg",
	// A 125x125 PNG, replaced by the vector seal.
	"thrift-supervision-office": "US-OfficeOfThriftSupervision-Seal.svg",
	// The scorer picked the black-and-white variant. This one carries the colour.
	"tennessee-valley-authority": "Tennessee-Valley-Authority-Logo.svg",
	// A 228x78 JPEG, replaced by the vector of the same wordmark.
	"bureau-of-the-fiscal-service": "Bureau of the Fiscal Service logo.svg",
};

/**
 * Agencies left out on purpose, with the reason.
 *
 * Wikimedia Commons has no vector and no large enough scan for these. Shipping a
 * 113 pixel thumbnail would break the promise that every mark in this set stays
 * sharp, so the honest move is to leave the agency out and say why. Remove an
 * entry here as soon as a usable file appears on Commons.
 */
export const EXCLUDED_SLUGS: Readonly<Record<string, string>> = {
	"arms-control-and-disarmament-agency":
		"Defunct since 1999. Commons holds only a small JPEG of the seal.",
	"defense-nuclear-facilities-safety-board": "Commons holds a 150x150 PNG and no vector.",
	"foreign-assets-control-office": "Commons holds a 259x327 JPEG of the OFAC logo and no vector.",
	"marine-mammal-commission": "Commons holds a 113x112 PNG and no vector.",
	"the-white-house-office":
		"The office has no seal of its own. The presidential seal is already in this set.",
	"uniformed-services-university-of-the-health-sciences":
		"Commons holds only a dark photographic scan and a 500x500 PNG. Neither is sharp enough.",
	"mines-bureau": "Abolished in 1996. Commons holds a 115x116 black and white scan of the seal.",
	"united-states-sentencing-commission": "Commons holds a 320x320 PNG of the seal and no vector.",
	"homeland-security-department":
		"A duplicate roster name for DHS. The only file found is the Federal Protective Service seal, a sub-unit, at 352x352.",

	// Wrong body. The discovery scorer matched on a shared word, and the review of
	// the contact sheet caught it. Each of these is a real Commons file for
	// something that is not the agency the roster names.
	"operations-office":
		"The roster entry names a function, and the match was the Combined Space Operations Center.",
	action:
		"The roster entry is the defunct ACTION agency; the match was a foreign Special Action Force.",
	"national-economic-council":
		"The match was Thailand's National Economic and Social Development Council, not the U.S. council.",
	"national-security-agency-central-security-service":
		"The same body as the NSA, which is already in the set.",
	"customs-service":
		"Abolished in 2003 and replaced by CBP, which is already in the set with its own seal.",
};

/**
 * Agencies allowed a file that sits just under the quality floor.
 *
 * The floor exists so a mark renders at 256 pixels without upscaling, which puts
 * it at 512 on the long edge. A line has to sit somewhere, and a file a few
 * percent under it is not visibly worse. Rather than move the floor, which would
 * quietly weaken it for every other agency, each near miss is waived here by name
 * with its size and the reason.
 *
 * A waiver is only for a file that is the best that exists anywhere. It is not a
 * way to accept a thumbnail: the entries below are all within 5 percent of the
 * floor.
 */
export const QUALITY_WAIVERS: Readonly<Record<string, string>> = {
	"geographic-names-board":
		"500x500, 2 percent under the floor. It is the largest file of this seal on Commons or on usgs.gov.",
};
