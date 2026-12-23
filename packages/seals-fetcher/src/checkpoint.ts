/**
 * Resumable progress for the long running tasks.
 *
 * A discovery pass makes one network call per agency, and a full fetch makes one
 * per seal. Both take long enough that a timeout, a rate limit, or a TLS proxy
 * hiccup will interrupt them. A checkpoint turns that from lost work into a cheap
 * resume: each finished record is appended to disk as it lands, and the next run
 * skips whatever is already recorded.
 *
 * The file is JSON Lines. Appending one line per record means an interrupted
 * write costs at most the last line, and the reader drops a torn line without
 * losing the rest.
 */

import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { CACHE_DIR } from "./paths.ts";

export interface CheckpointRecord {
	/** Stable identity for the unit of work, usually an agency slug. */
	readonly key: string;
}

export class Checkpoint<T extends CheckpointRecord> {
	private readonly file: string;
	private readonly records = new Map<string, T>();

	constructor(name: string) {
		this.file = path.join(CACHE_DIR, `${name}.jsonl`);
	}

	get path(): string {
		return this.file;
	}

	get size(): number {
		return this.records.size;
	}

	/** Load prior progress. Returns the number of records restored. */
	async load(parse: (value: unknown) => T | null): Promise<number> {
		await mkdir(CACHE_DIR, { recursive: true });
		const file = Bun.file(this.file);
		if (!(await file.exists())) return 0;

		for (const line of (await file.text()).split("\n")) {
			const trimmed = line.trim();
			if (trimmed === "") continue;
			let raw: unknown;
			try {
				raw = JSON.parse(trimmed);
			} catch {
				continue; // A torn final line from an interrupted run.
			}
			const record = parse(raw);
			if (record !== null) this.records.set(record.key, record);
		}
		return this.records.size;
	}

	has(key: string): boolean {
		return this.records.has(key);
	}

	get(key: string): T | undefined {
		return this.records.get(key);
	}

	all(): T[] {
		return [...this.records.values()];
	}

	/** Record one result and append it to disk straight away. */
	async put(record: T): Promise<void> {
		this.records.set(record.key, record);
		await mkdir(CACHE_DIR, { recursive: true });
		await appendFile(this.file, `${JSON.stringify(record)}\n`, "utf8");
	}

	/** Forget one record, so a single unit of work can be redone. */
	async drop(key: string): Promise<void> {
		if (!this.records.delete(key)) return;
		await this.rewrite();
	}

	/** Throw the progress away, for a --restart run. */
	async clear(): Promise<void> {
		this.records.clear();
		await this.rewrite();
	}

	/** Write the whole set back, after a record is dropped or cleared. */
	private async rewrite(): Promise<void> {
		await mkdir(CACHE_DIR, { recursive: true });
		const lines = this.all().map((record) => JSON.stringify(record));
		await Bun.write(this.file, lines.length === 0 ? "" : `${lines.join("\n")}\n`);
	}
}
