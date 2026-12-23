/**
 * Small Wikimedia Commons client for the seal fetcher.
 *
 * The Commons API is a JSON boundary, so every response is parsed with zod
 * before the rest of the script trusts it. Requests are serialised with a
 * short delay because the API throttles bursts from one client.
 */

import { z } from "zod";

const API = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT = "america-agency-seals/1.0 (https://agency-seals.caelinsutch.com/) bun-fetch";
const REQUEST_GAP_MS = 700;

// Both the API URL and the download URL are checked against this allowlist
// before any request leaves the process. The download URL comes back from the
// API, so it counts as remote input.
const ALLOWED_HOSTS = new Set(["upload.wikimedia.org", "commons.wikimedia.org"]);

function assertAllowedUrl(raw: string | URL): URL {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		throw new Error(`Refusing malformed URL: ${String(raw)}`);
	}
	if (url.protocol !== "https:") {
		throw new Error(`Refusing non-HTTPS URL: ${url.href}`);
	}
	if (!ALLOWED_HOSTS.has(url.hostname)) {
		throw new Error(`Refusing host outside the allowlist: ${url.hostname}`);
	}
	return url;
}

const imageInfoSchema = z.object({
	url: z.string().url(),
	descriptionurl: z.string().url().optional(),
	mime: z.string(),
	size: z.number().int().nonnegative(),
	width: z.number().int().nonnegative().optional(),
	height: z.number().int().nonnegative().optional(),
	extmetadata: z
		.object({
			LicenseShortName: z.object({ value: z.string() }).optional(),
			Artist: z.object({ value: z.string() }).optional(),
		})
		.optional(),
});

const queryPageSchema = z.object({
	title: z.string(),
	missing: z.string().optional(),
	imageinfo: z.array(imageInfoSchema).optional(),
});

const imageInfoResponseSchema = z.object({
	query: z.object({ pages: z.record(z.string(), queryPageSchema) }).optional(),
});

const searchResponseSchema = z.object({
	query: z.object({ search: z.array(z.object({ title: z.string() })) }).optional(),
});

export interface CommonsFile {
	readonly title: string;
	readonly url: string;
	readonly descriptionUrl: string | null;
	readonly mime: string;
	readonly size: number;
	readonly width: number | null;
	readonly height: number | null;
	readonly license: string | null;
}

let lastRequestAt = 0;

async function pace(): Promise<void> {
	const wait = REQUEST_GAP_MS - (Date.now() - lastRequestAt);
	if (wait > 0) await Bun.sleep(wait);
	lastRequestAt = Date.now();
}

// upload.wikimedia.org answers 429 once a client asks for many files in a row.
// A retry with exponential backoff, plus Retry-After when the server sends it,
// turns that into a slow run instead of 40 failed downloads.
const MAX_ATTEMPTS = 5;
const BASE_BACKOFF_MS = 1500;

function retryDelayMs(res: Response, attempt: number): number {
	const header = res.headers.get("retry-after");
	const fromHeader = header === null ? Number.NaN : Number.parseInt(header, 10);
	if (Number.isFinite(fromHeader) && fromHeader > 0) return fromHeader * 1000;
	return BASE_BACKOFF_MS * 2 ** attempt;
}

function isRetryable(status: number): boolean {
	return status === 429 || status === 503 || status === 504;
}

/** Fetch with pacing, and retry on the throttling statuses Commons uses. */
async function politeFetch(target: string | URL, label: string): Promise<Response> {
	const url = assertAllowedUrl(target);
	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
		await pace();
		const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
		if (res.ok) return res;
		if (!isRetryable(res.status) || attempt === MAX_ATTEMPTS - 1) {
			throw new Error(`${label} returned ${res.status}`);
		}
		const delay = retryDelayMs(res, attempt);
		console.warn(`  ${label} returned ${res.status}; retry in ${delay} ms`);
		await Bun.sleep(delay);
	}
	throw new Error(`${label} failed after ${MAX_ATTEMPTS} attempts`);
}

async function apiJson(params: Record<string, string>): Promise<unknown> {
	const url = `${API}?${new URLSearchParams({ format: "json", formatversion: "1", ...params })}`;
	const res = await politeFetch(url, "Commons API");
	return res.json();
}

/** Resolve one exact Commons file title to its download URL, or null when it is gone. */
export async function resolveCommonsFile(title: string): Promise<CommonsFile | null> {
	const parsed = imageInfoResponseSchema.parse(
		await apiJson({
			action: "query",
			prop: "imageinfo",
			iiprop: "url|mime|size|extmetadata",
			titles: `File:${title}`,
		}),
	);
	const pages = Object.values(parsed.query?.pages ?? {});
	const page = pages[0];
	if (page === undefined || page.missing !== undefined) return null;
	const info = page.imageinfo?.[0];
	if (info === undefined) return null;
	return {
		title: page.title.replace(/^File:/, ""),
		url: info.url,
		descriptionUrl: info.descriptionurl ?? null,
		mime: info.mime,
		size: info.size,
		width: info.width ?? null,
		height: info.height ?? null,
		license: info.extmetadata?.LicenseShortName?.value ?? null,
	};
}

/** List candidate Commons file titles for a query. Used by `--search`, never automatically. */
export async function searchCommonsFiles(query: string, limit = 12): Promise<string[]> {
	const parsed = searchResponseSchema.parse(
		await apiJson({
			action: "query",
			list: "search",
			srsearch: query,
			srnamespace: "6",
			srlimit: String(limit),
		}),
	);
	return (parsed.query?.search ?? []).map((hit) => hit.title.replace(/^File:/, ""));
}

/**
 * Fetch a mark straight from an agency's own site.
 *
 * Only a federal host is allowed. That keeps the provenance argument honest: the
 * file is a work of the federal government, published by the agency itself.
 */
export async function downloadOfficialFile(
	rawUrl: string,
): Promise<{ bytes: Uint8Array; mime: string }> {
	let url: URL;
	try {
		url = new URL(rawUrl);
	} catch {
		throw new Error(`Refusing malformed official URL: ${rawUrl}`);
	}
	if (url.protocol !== "https:") throw new Error(`Refusing non-HTTPS URL: ${rawUrl}`);
	if (!/\.(gov|mil)$/.test(url.hostname)) {
		throw new Error(`Refusing host outside .gov and .mil: ${url.hostname}`);
	}

	await pace();
	const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
	if (!res.ok) throw new Error(`Official source returned ${res.status} for ${rawUrl}`);
	const mime = (res.headers.get("content-type") ?? "").split(";")[0]?.trim() ?? "";
	return { bytes: new Uint8Array(await res.arrayBuffer()), mime };
}

/** Download the bytes of a resolved Commons file. */
export async function downloadCommonsFile(file: CommonsFile): Promise<Uint8Array> {
	const res = await politeFetch(file.url, `Download of ${file.title}`);
	return new Uint8Array(await res.arrayBuffer());
}
