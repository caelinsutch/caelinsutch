/**
 * What "high quality" means for a mark, in one place.
 *
 * The fetcher applies this before writing a file and the verifier applies it to
 * what is on disk. They used to hold separate copies of the numbers, and they
 * drifted: the verifier failed a file the fetcher had just accepted. One
 * definition, imported twice.
 */

/**
 * A bitmap has to render at 256 pixels without upscaling, which is the largest a
 * mark gets in the grid before the viewer is clearly zoomed in. Twice that is the
 * floor for the long edge.
 */
export const MIN_BITMAP_LONG_EDGE = 512;

/**
 * The short edge floor is much lower on purpose. A wide wordmark such as the DFC
 * logo is 612x133 and perfectly sharp. A 500x500 thumbnail of a round seal is
 * not, because the artwork fills the square, and the long edge rule catches it.
 */
export const MIN_BITMAP_SHORT_EDGE = 96;

export interface Dimensions {
	readonly width: number;
	readonly height: number;
}

/** Whether a bitmap clears the floor. */
export function bitmapIsSharpEnough(size: Dimensions): boolean {
	const longest = Math.max(size.width, size.height);
	const shortest = Math.min(size.width, size.height);
	return longest >= MIN_BITMAP_LONG_EDGE && shortest >= MIN_BITMAP_SHORT_EDGE;
}

/** The message to show when a bitmap is too small. */
export function tooSmallMessage(what: string, size: Dimensions): string {
	return `${what} is ${size.width}x${size.height}, under the ${MIN_BITMAP_LONG_EDGE}x${MIN_BITMAP_SHORT_EDGE} floor`;
}
