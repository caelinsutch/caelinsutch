/**
 * Agencies whose mark comes from their own site, not from Wikimedia Commons.
 *
 * Commons has no free file for these, and each is an active agency, so leaving
 * them out would break the claim of covering every agency. A work of the federal
 * government is not under copyright, so the mark published on the agency's own
 * site is usable.
 *
 * Every URL here was fetched and looked at. Three kinds of file were rejected
 * rather than guessed at: a logo that is white on transparent, a page that serves
 * the parent department's seal instead of the agency's own, and a mark published
 * only at a size that would blur. The NCUA, PCLOB, BOEM, and
 * Sentencing Commission fall in that last group: their sites ship the mark at
 * 103, 320, 246, and 132 pixels wide. OFAC and the NCUA also publish a vector,
 * but each is white on transparent and renders as nothing.
 */

import type { SealSource } from "./types.ts";

export const OFFICIAL_SEAL_SOURCES: readonly SealSource[] = [
	{
		slug: "international-trade-commission",
		name: "United States International Trade Commission",
		file: "USITC seal (usitc.gov)",
		url: "https://www.usitc.gov/themes/usitc_uswds_v2/usitc-logo.svg",
		kind: "seal",
		group: "regulator",
	},
	{
		slug: "pension-benefit-guaranty-corporation",
		name: "Pension Benefit Guaranty Corporation",
		file: "PBGC logo (pbgc.gov)",
		url: "https://www.pbgc.gov/themes/custom/pbgc_theme/assets/img/logo.svg",
		kind: "logo",
		group: "independent",
	},
	{
		slug: "special-counsel",
		name: "Office of Special Counsel",
		file: "OSC seal (osc.gov)",
		url: "https://osc.gov/img/osc-logo.svg",
		kind: "seal",
		group: "independent",
	},
	{
		slug: "legal-services-corporation",
		name: "Legal Services Corporation",
		file: "LSC logo (lsc.gov)",
		url: "https://www.lsc.gov/themes/lsc/img/protecting-the-promise-logo.png",
		kind: "logo",
		group: "independent",
	},
	{
		slug: "development-finance-corporation",
		name: "U.S. International Development Finance Corporation",
		file: "DFC logo (dfc.gov)",
		url: "https://www.dfc.gov/sites/default/files/logo.png",
		kind: "logo",
		group: "independent",
	},
	{
		slug: "alcohol-and-tobacco-tax-and-trade-bureau",
		name: "Alcohol and Tobacco Tax and Trade Bureau",
		file: "TTB seal (ttb.gov)",
		url: "https://www.ttb.gov/themes/custom/ttb/assets/img/TTB_logo_web.svg",
		kind: "seal",
		group: "treasury",
	},
	{
		slug: "international-trade-administration",
		name: "International Trade Administration",
		file: "ITA logo (trade.gov)",
		url: "https://www.trade.gov/themes/custom/ita/logo.svg",
		kind: "logo",
		group: "commerce",
	},
	{
		slug: "surface-mining-reclamation-and-enforcement-office",
		name: "Office of Surface Mining Reclamation and Enforcement",
		file: "OSMRE seal (osmre.gov)",
		url: "https://www.osmre.gov/themes/custom/osmre/OSMLogoColor.png",
		kind: "seal",
		group: "land",
	},
];
