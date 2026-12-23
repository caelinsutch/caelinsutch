// All times are seconds. These functions are pure so a frame can be sampled in any order.
export type Curve = (progress: number) => number;
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const smooth: Curve = (t) => t * t * t * (10 + t * (6 * t - 15));
export const easeOut: Curve = (t) => 1 - (1 - t) ** 4;
export const spring: Curve = (t) =>
	1 - Math.exp(-6 * t) * (Math.cos(7 * t) + (6 / 7) * Math.sin(7 * t));

export function progress(time: number, start: number, duration: number, curve: Curve = smooth) {
	if (time < start) {
		return 0;
	}
	if (time >= start + duration) {
		return 1;
	}
	return curve((time - start) / duration);
}

export type Point = { x: number; y: number };
export type Move = Point & {
	start: number;
	duration: number;
	/** Signed perpendicular bend in pixels. Drags stay straight. */
	bend?: number;
	drag?: boolean;
};

export function cursor(
	origin: Point,
	moves: ReadonlyArray<Move>,
	clicks: ReadonlyArray<number> = [],
) {
	let end = -Infinity;
	for (const move of moves) {
		if (
			!Number.isFinite(move.start) ||
			!Number.isFinite(move.duration) ||
			move.duration <= 0 ||
			move.start < end - 1e-9
		) {
			throw new RangeError("Cursor moves need positive durations and cannot overlap");
		}
		end = move.start + move.duration;
	}
	return (time: number) => {
		let { x, y } = origin;
		let pressure = 0;
		for (const move of moves) {
			const { start, duration, drag } = move;
			if (drag) {
				pressure = Math.max(
					pressure,
					progress(time, start - 0.08, 0.08) - progress(time, start + duration, 0.12),
				);
			}
			if (time < start) {
				break;
			}
			if (time >= start + duration) {
				x = move.x;
				y = move.y;
				continue;
			}
			const dx = move.x - x,
				dy = move.y - y;
			const distance = Math.hypot(dx, dy);
			// A slightly earlier velocity peak leaves room for fine aiming at the target.
			const u = (time - start) / duration;
			const p = smooth(drag ? u : u + 0.3 * u * (1 - u));
			const bend = drag ? 0 : (move.bend ?? Math.min(distance * 0.09, 38));
			const arc = (4 * p * (1 - p) * bend) / (distance || 1);
			x += dx * p - dy * arc;
			y += dy * p + dx * arc;
			break;
		}
		for (const at of clicks) {
			pressure = Math.max(
				pressure,
				progress(time, at - 0.065, 0.065) - progress(time, at + 0.025, 0.12),
			);
		}
		return { x, y, pressure };
	};
}

// Sample a looping sequence without accumulating frame-rate or timer drift.
export function sequence<T>(
	shots: ReadonlyArray<readonly [duration: number, scene: T]>,
	offset = 0,
) {
	if (!shots.length || shots.some(([length]) => !Number.isFinite(length) || length <= 0)) {
		throw new RangeError("Provide at least one shot, each with a positive duration");
	}
	const duration = shots.reduce((sum, [length]) => sum + length, 0);
	return {
		duration,
		sample(time: number) {
			let local = (time + offset) % duration;
			if (local < 0) {
				local += duration;
			}
			for (const [length, scene] of shots) {
				if (local < length) {
					return { scene, time: local };
				}
				local -= length;
			}
			return { scene: shots[0][1], time: 0 };
		},
	};
}

// Round absolute positions only. A beat can span a fractional number of frames.
export function beatGrid(bpm: number, fps: number, beatsPerBar = 4) {
	if (
		![bpm, fps, beatsPerBar].every((value) => Number.isFinite(value) && value > 0) ||
		!Number.isInteger(beatsPerBar)
	) {
		throw new RangeError("Expected positive BPM and FPS and a positive integer bar length");
	}
	const beat = (count: number) => (count * 60) / bpm;
	return {
		fps,
		beat,
		bar: (count: number) => beat(count * beatsPerBar),
		frame: (count: number) => Math.round(beat(count) * fps),
	};
}
