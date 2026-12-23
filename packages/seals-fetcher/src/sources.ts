/**
 * Source table for federal agency seals.
 *
 * Every entry names an exact Wikimedia Commons file. The exact title matters:
 * a fuzzy search picks the wrong agency often enough that it is not safe
 * (a search for "Department of the Army seal" returns the Veterans Affairs
 * seal first). Add new agencies here, then run `bun run seals:fetch`.
 *
 * `slug` is the output file stem and the public path stem.
 * `name` is the label the marquee shows.
 * `file` is the Commons file title without the "File:" prefix.
 * `group` only orders this table for humans; it is not shipped to the client.
 */

export type { SealGroup, SealSource } from "./types.ts";
import { identityKey } from "./identity.ts";
import { OFFICIAL_SEAL_SOURCES } from "./official.ts";
import { EXCLUDED_SLUGS, SOURCE_OVERRIDES } from "./overrides.ts";
import { DISCOVERED_SEAL_SOURCES } from "./sources.discovered.ts";
import type { SealSource } from "./types.ts";

export const CURATED_SEAL_SOURCES: readonly SealSource[] = [
	// National symbols
	{
		slug: "great-seal",
		name: "Great Seal of the United States",
		file: "Great Seal of the United States (obverse).svg",
		group: "national",
	},
	{
		slug: "president",
		name: "Seal of the President of the United States",
		file: "Seal of the President of the United States.svg",
		group: "national",
	},

	// Executive departments
	{
		slug: "agriculture",
		name: "Department of Agriculture",
		file: "Seal of the United States Department of Agriculture.svg",
		group: "department",
	},
	{
		slug: "commerce",
		name: "Department of Commerce",
		file: "Seal of the United States Department of Commerce.svg",
		group: "department",
	},
	{
		slug: "defense",
		name: "Department of Defense",
		file: "Seal of the United States Department of Defense.svg",
		group: "department",
	},
	{
		slug: "education",
		name: "Department of Education",
		file: "Seal of the United States Department of Education.svg",
		group: "department",
	},
	{
		slug: "energy",
		name: "Department of Energy",
		file: "Seal of the United States Department of Energy.svg",
		group: "department",
	},
	{
		slug: "health-and-human-services",
		name: "Department of Health and Human Services",
		file: "Seal of the United States Department of Health and Human Services.svg",
		group: "department",
	},
	{
		slug: "homeland-security",
		name: "Department of Homeland Security",
		file: "Seal of the United States Department of Homeland Security.svg",
		group: "department",
	},
	{
		slug: "housing-and-urban-development",
		name: "Department of Housing and Urban Development",
		file: "Seal of the United States Department of Housing and Urban Development.svg",
		group: "department",
	},
	{
		slug: "interior",
		name: "Department of the Interior",
		file: "Seal of the United States Department of the Interior.svg",
		group: "department",
	},
	{
		slug: "justice",
		name: "Department of Justice",
		file: "Seal of the United States Department of Justice.svg",
		group: "department",
	},
	{
		slug: "labor",
		name: "Department of Labor",
		file: "Seal of the United States Department of Labor.svg",
		group: "department",
	},
	{
		slug: "state",
		name: "Department of State",
		file: "Seal of the United States Department of State.svg",
		group: "department",
	},
	{
		slug: "transportation",
		name: "Department of Transportation",
		file: "Seal of the United States Department of Transportation.svg",
		group: "department",
	},
	{
		slug: "treasury",
		name: "Department of the Treasury",
		file: "Seal of the United States Department of the Treasury.svg",
		group: "department",
	},
	{
		slug: "veterans-affairs",
		name: "Department of Veterans Affairs",
		file: "Seal of the United States Department of Veterans Affairs.svg",
		group: "department",
	},

	// Military departments and services
	{
		slug: "army",
		name: "Department of the Army",
		file: "Emblem of the United States Department of the Army.svg",
		group: "military",
	},
	{
		slug: "navy",
		name: "Department of the Navy",
		file: "Seal of the United States Department of the Navy.svg",
		group: "military",
	},
	{
		slug: "air-force",
		name: "Department of the Air Force",
		file: "Seal of the United States Department of the Air Force.svg",
		group: "military",
	},
	{
		slug: "marine-corps",
		name: "United States Marine Corps",
		file: "Seal of the United States Marine Corps.svg",
		group: "military",
	},
	{
		slug: "coast-guard",
		name: "United States Coast Guard",
		file: "Seal of the United States Coast Guard.svg",
		group: "military",
	},
	{
		slug: "space-force",
		name: "United States Space Force",
		file: "Seal of the United States Space Force.svg",
		group: "military",
	},
	{
		slug: "national-guard",
		name: "National Guard Bureau",
		file: "Seal of the National Guard Bureau (US).svg",
		group: "military",
	},

	// Legislative branch
	{
		slug: "congress",
		name: "United States Congress",
		file: "Seal of the United States Congress.svg",
		group: "legislative",
	},
	{
		slug: "senate",
		name: "United States Senate",
		file: "Seal of the United States Senate.svg",
		group: "legislative",
	},
	{
		slug: "house-of-representatives",
		name: "U.S. House of Representatives",
		file: "Seal of the United States House of Representatives.svg",
		group: "legislative",
	},
	{
		slug: "library-of-congress",
		name: "Library of Congress",
		file: "Seal of the United States Library of Congress.svg",
		group: "legislative",
	},
	{
		slug: "government-publishing-office",
		name: "Government Publishing Office",
		file: "Logo of the United States Government Publishing Office.svg",
		group: "legislative",
	},
	{
		slug: "government-accountability-office",
		name: "Government Accountability Office",
		file: "Seal of the United States Government Accountability Office.svg",
		group: "legislative",
	},

	// Judicial branch
	{
		slug: "supreme-court",
		name: "Supreme Court of the United States",
		file: "Seal of the United States Supreme Court.svg",
		group: "judicial",
	},

	// Justice bureaus
	{
		slug: "federal-bureau-of-investigation",
		name: "Federal Bureau of Investigation",
		file: "Seal of the Federal Bureau of Investigation.svg",
		group: "justice",
	},
	{
		slug: "drug-enforcement-administration",
		name: "Drug Enforcement Administration",
		file: "Seal of the United States Drug Enforcement Administration.svg",
		group: "justice",
	},
	{
		slug: "us-marshals",
		name: "United States Marshals Service",
		file: "Seal of the United States Marshals Service.svg",
		group: "justice",
	},
	{
		slug: "bureau-of-prisons",
		name: "Federal Bureau of Prisons",
		file: "Seal of the Federal Bureau of Prisons.svg",
		group: "justice",
	},
	{
		slug: "atf",
		name: "Bureau of Alcohol, Tobacco, Firearms and Explosives",
		file: "Seal of the Bureau of Alcohol, Tobacco, Firearms and Explosives.svg",
		group: "justice",
	},

	// Intelligence community
	{
		slug: "central-intelligence-agency",
		name: "Central Intelligence Agency",
		file: "Seal of the Central Intelligence Agency.svg",
		group: "intelligence",
	},
	{
		slug: "national-security-agency",
		name: "National Security Agency",
		file: "Seal of the U.S. National Security Agency.svg",
		group: "intelligence",
	},
	{
		slug: "director-of-national-intelligence",
		name: "Office of the Director of National Intelligence",
		file: "Seal of the Office of the Director of National Intelligence.svg",
		group: "intelligence",
	},

	// Homeland Security components
	{
		slug: "customs-and-border-protection",
		name: "U.S. Customs and Border Protection",
		// Commons has no CBP seal as a vector, so this is the high resolution scan.
		file: "Seal of U.S. Customs and Border Protection.png",
		group: "homeland",
	},
	{
		slug: "immigration-and-customs-enforcement",
		name: "U.S. Immigration and Customs Enforcement",
		file: "Seal of the U.S. Immigration and Customs Enforcement.svg",
		group: "homeland",
	},
	{
		slug: "citizenship-and-immigration-services",
		name: "U.S. Citizenship and Immigration Services",
		file: "USCIS logo English.svg",
		group: "homeland",
	},
	{
		slug: "secret-service",
		name: "United States Secret Service",
		file: "Logo of the United States Secret Service.svg",
		group: "homeland",
	},
	{
		slug: "fema",
		name: "Federal Emergency Management Agency",
		file: "Seal of the Federal Emergency Management Agency.svg",
		group: "homeland",
	},
	{
		slug: "tsa",
		name: "Transportation Security Administration",
		file: "Transportation Security Administration seal.svg",
		group: "homeland",
	},

	// Treasury bureaus
	{
		slug: "internal-revenue-service",
		name: "Internal Revenue Service",
		file: "Seal of the United States Internal Revenue Service.svg",
		group: "treasury",
	},

	// Land and resource agencies
	{
		slug: "national-park-service",
		name: "National Park Service",
		file: "US-NationalParkService-Logo.svg",
		group: "land",
	},
	{
		slug: "forest-service",
		name: "Forest Service",
		file: "Logo of the United States Forest Service.svg",
		group: "land",
	},
	{
		slug: "fish-and-wildlife-service",
		name: "Fish and Wildlife Service",
		file: "Seal of the United States Fish and Wildlife Service.svg",
		group: "land",
	},
	{
		slug: "bureau-of-land-management",
		name: "Bureau of Land Management",
		file: "Logo of the United States Bureau of Land Management.svg",
		group: "land",
	},
	{
		slug: "geological-survey",
		name: "United States Geological Survey",
		file: "Seal of the United States Geological Survey.svg",
		group: "land",
	},

	// Commerce bureaus
	{
		slug: "patent-and-trademark-office",
		name: "Patent and Trademark Office",
		file: "Seal of the United States Patent and Trademark Office.svg",
		group: "commerce",
	},
	{
		slug: "census-bureau",
		name: "United States Census Bureau",
		file: "Seal of the United States Census Bureau.svg",
		group: "commerce",
	},
	{
		slug: "noaa",
		name: "National Oceanic and Atmospheric Administration",
		file: "NOAA logo.svg",
		group: "commerce",
	},

	// Health agencies
	{
		slug: "food-and-drug-administration",
		name: "Food and Drug Administration",
		file: "Logo of the United States Food and Drug Administration.svg",
		group: "health",
	},
	{
		slug: "centers-for-disease-control",
		name: "Centers for Disease Control and Prevention",
		file: "US CDC logo.svg",
		group: "health",
	},
	{
		slug: "national-institutes-of-health",
		name: "National Institutes of Health",
		file: "NIH 2013 logo vertical.svg",
		group: "health",
	},
	{
		slug: "centers-for-medicare-medicaid",
		name: "Centers for Medicare & Medicaid Services",
		file: "Centers for Medicare and Medicaid Services logo.svg",
		group: "health",
	},

	// Regulators
	{
		slug: "federal-aviation-administration",
		name: "Federal Aviation Administration",
		file: "Seal of the United States Federal Aviation Administration.svg",
		group: "regulator",
	},
	{
		slug: "surface-transportation-board",
		name: "Surface Transportation Board",
		file: "US-SurfaceTransportationBoard-Seal.svg",
		group: "regulator",
	},
	{
		slug: "federal-energy-regulatory-commission",
		name: "Federal Energy Regulatory Commission",
		file: "Seal of the United States Federal Energy Regulatory Commission.svg",
		group: "regulator",
	},
	{
		slug: "nuclear-regulatory-commission",
		name: "Nuclear Regulatory Commission",
		// The vector on Commons is the NRC wordmark. This is the actual seal.
		file: "Seal of the United States Nuclear Regulatory Commission.png",
		group: "regulator",
	},
	{
		slug: "environmental-protection-agency",
		name: "Environmental Protection Agency",
		file: "Seal of the United States Environmental Protection Agency.svg",
		group: "regulator",
	},
	{
		slug: "federal-communications-commission",
		name: "Federal Communications Commission",
		file: "Seal of the United States Federal Communications Commission.svg",
		group: "regulator",
	},
	{
		slug: "federal-trade-commission",
		name: "Federal Trade Commission",
		file: "Seal of the United States Federal Trade Commission.svg",
		group: "regulator",
	},
	{
		slug: "securities-and-exchange-commission",
		name: "Securities and Exchange Commission",
		file: "Seal of the United States Securities and Exchange Commission.svg",
		group: "regulator",
	},
	{
		slug: "national-labor-relations-board",
		name: "National Labor Relations Board",
		file: "Seal of the National Labor Relations Board.svg",
		group: "regulator",
	},
	{
		slug: "national-transportation-safety-board",
		name: "National Transportation Safety Board",
		file: "Seal of the United States National Transportation Safety Board.svg",
		group: "regulator",
	},
	{
		slug: "consumer-financial-protection-bureau",
		name: "Consumer Financial Protection Bureau",
		file: "Seal of the Consumer Financial Protection Bureau.svg",
		group: "regulator",
	},
	{
		slug: "federal-reserve",
		name: "Federal Reserve System",
		file: "Seal of the United States Federal Reserve System.svg",
		group: "regulator",
	},

	// Independent agencies
	{
		slug: "nasa",
		name: "National Aeronautics and Space Administration",
		file: "NASA seal.svg",
		group: "independent",
	},
	{
		slug: "social-security-administration",
		name: "Social Security Administration",
		file: "US-SocialSecurityAdmin-Seal.svg",
		group: "independent",
	},
	{
		slug: "small-business-administration",
		name: "Small Business Administration",
		file: "Seal of the United States Small Business Administration.svg",
		group: "independent",
	},
	{
		slug: "office-of-personnel-management",
		name: "Office of Personnel Management",
		file: "Seal of the United States Office of Personnel Management.svg",
		group: "independent",
	},
	{
		slug: "general-services-administration",
		name: "General Services Administration",
		file: "Seal of the General Services Administration.svg",
		group: "independent",
	},
	{
		slug: "national-archives",
		name: "National Archives and Records Administration",
		file: "Seal of the United States National Archives and Records Administration.svg",
		group: "independent",
	},
	{
		slug: "national-science-foundation",
		name: "National Science Foundation",
		file: "National Science Foundation (2009-).svg",
		group: "independent",
	},
	{
		slug: "peace-corps",
		name: "Peace Corps",
		file: "US-PeaceCorps-Logo.svg",
		group: "independent",
	},
	{
		slug: "usaid",
		name: "U.S. Agency for International Development",
		file: "Seal of the United States Agency for International Development.svg",
		group: "independent",
	},
	{
		slug: "postal-service",
		name: "United States Postal Service",
		file: "USPS - Color Logo.svg",
		group: "independent",
	},
	{
		slug: "amtrak",
		name: "National Railroad Passenger Corporation (Amtrak)",
		file: "Amtrak logo 2.svg",
		group: "independent",
	},

	// Added after an audit against the Federal Register roster showed the set was
	// missing agencies most people can name. Each title was resolved directly, not
	// taken from a search result.
	{
		slug: "export-import-bank",
		name: "Export-Import Bank of the United States",
		file: "Seal of the United States Export-Import Bank.svg",
		group: "independent",
	},
	{
		slug: "americorps",
		name: "AmeriCorps",
		file: "AmeriCorps logo.svg",
		group: "independent",
	},
	{
		slug: "agency-for-global-media",
		name: "U.S. Agency for Global Media",
		file: "Logo of the U.S. Agency for Global Media.svg",
		group: "independent",
	},
	{
		slug: "national-endowment-for-the-arts",
		name: "National Endowment for the Arts",
		file: "National Endowment for the Arts (NEA) Logo 2018 Square.svg",
		group: "independent",
	},
	{
		slug: "national-endowment-for-the-humanities",
		name: "National Endowment for the Humanities",
		file: "US-NEH-Seal.svg",
		group: "independent",
	},
	{
		slug: "chemical-safety-board",
		name: "Chemical Safety and Hazard Investigation Board",
		file: "US-ChemicalSafetyBoard-Seal.svg",
		group: "regulator",
	},
	{
		slug: "office-of-national-drug-control-policy",
		name: "Office of National Drug Control Policy",
		file: "US-ONDCP-Seal.svg",
		group: "national",
	},
	{
		slug: "us-mint",
		name: "United States Mint",
		file: "Seal of the United States Mint.svg",
		group: "treasury",
	},
	{
		slug: "bureau-of-engraving-and-printing",
		name: "Bureau of Engraving and Printing",
		file: "Seal of the United States Bureau of Engraving and Printing.svg",
		group: "treasury",
	},
	{
		slug: "bureau-of-reclamation",
		name: "Bureau of Reclamation",
		file: "US-DOI-BureauOfReclamation-Seal.svg",
		group: "land",
	},
	{
		slug: "bureau-of-indian-affairs",
		name: "Bureau of Indian Affairs",
		file: "Seal of the United States Bureau of Indian Affairs.svg",
		group: "land",
	},
	{
		slug: "natural-resources-conservation-service",
		name: "Natural Resources Conservation Service",
		file: "US-NaturalResourcesConservationService-Logo.svg",
		group: "land",
	},
	{
		slug: "agricultural-research-service",
		name: "Agricultural Research Service",
		file: "US-AgriculturalResearchService-Logo.svg",
		group: "land",
	},
	{
		slug: "nist",
		name: "National Institute of Standards and Technology",
		file: "NIST logo.svg",
		group: "commerce",
	},
	{
		slug: "osha",
		name: "Occupational Safety and Health Administration",
		file: "US-OSHA-Logo.svg",
		group: "regulator",
	},
	{
		slug: "bureau-of-labor-statistics",
		name: "Bureau of Labor Statistics",
		file: "Bureau of Labor Statistics logo.svg",
		group: "commerce",
	},
	{
		slug: "maritime-administration",
		name: "Maritime Administration",
		file: "US-MaritimeAdministration-Seal.svg",
		group: "regulator",
	},
	{
		slug: "national-reconnaissance-office",
		name: "National Reconnaissance Office",
		file: "US-NationalReconnaissanceOffice-Seal.svg",
		group: "intelligence",
	},
	{
		slug: "missile-defense-agency",
		name: "Missile Defense Agency",
		file: "Seal of the U.S. Missile Defense Agency.svg",
		group: "military",
	},
];

/**
 * Every agency the repo covers: the curated table first, then the agencies the
 * discovery pass found in the Federal Register roster.
 *
 * Four rules apply, in this order:
 *   1. A slug in EXCLUDED_SLUGS is dropped, because Commons has nothing usable.
 *   2. A slug in SOURCE_OVERRIDES takes the file a human chose.
 *   3. A curated entry wins a collision, because a human wrote it.
 *   4. A discovered entry is dropped when it repeats an agency already in the
 *      set, by identity or by file. The roster phrases the same body several
 *      ways, so "Homeland Security Department" would otherwise land beside
 *      "Department of Homeland Security" carrying a sub-unit's seal.
 */
export const SEAL_SOURCES: readonly SealSource[] = (() => {
	const bySlug = new Map<string, SealSource>();
	const identities = new Set<string>();
	const files = new Set<string>();

	// Official sources come after the curated table and before the discovered one:
	// a human chose them, and they must beat a discovered near-match.
	for (const source of [
		...CURATED_SEAL_SOURCES,
		...OFFICIAL_SEAL_SOURCES,
		...DISCOVERED_SEAL_SOURCES,
	]) {
		if (source.slug in EXCLUDED_SLUGS) continue;
		if (bySlug.has(source.slug)) continue;

		const override = SOURCE_OVERRIDES[source.slug];
		const resolved = override === undefined ? source : { ...source, file: override };
		const identity = identityKey(resolved.name);
		const file = resolved.file.toLowerCase();
		if (identities.has(identity) || files.has(file)) continue;

		bySlug.set(resolved.slug, resolved);
		identities.add(identity);
		files.add(file);
	}

	return [...bySlug.values()];
})();

/** Agencies deliberately left out, with the reason, for the README and reports. */
export const EXCLUSIONS: readonly { slug: string; reason: string }[] = Object.entries(
	EXCLUDED_SLUGS,
).map(([slug, reason]) => ({ slug, reason }));
