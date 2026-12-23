# @caelinsutch/reel

Use this private workspace package for time-based animation in a browser or an offline render. It has no runtime dependencies. Add `"@caelinsutch/reel": "workspace:*"` to the consuming app.

## Set the tempo

`beatGrid(120, 60)` sets 120 BPM at 60 fps with four beats per bar. The optional third argument sets beats per bar. Count from zero and use fractional beats for subdivisions.

```ts
import { beatGrid, sequence } from "@caelinsutch/reel";

const { beat, bar, frame } = beatGrid(120, 60);
const shots = sequence([
	[bar(1), "intro"],
	[beat(2), "detail"],
]);
const click = beat(1.5); // 0.75 seconds
const cutFrame = frame(4); // frame 120
```

Keep cursor approaches and easing in seconds. Place clicks and cuts on beats. For fractional frame rates, use `frame(totalBeats)` to avoid accumulating rounding errors.

## Move a cursor

All times are in seconds. Sample the same track at `frame / fps` for video or elapsed milliseconds divided by 1000 for a browser animation.

```ts
import { cursor, mix, progress } from "@caelinsutch/reel";

const drag = { start: 1, duration: 0.7, x: 500, y: 100, drag: true };
const pointer = cursor(
	{ x: 20, y: 240 },
	[{ start: 0, duration: 0.55, x: 100, y: 100, bend: 18 }, drag],
	[0.72],
);

export function sample(time: number) {
	const { x, y, pressure } = pointer(time);
	const sliderX = mix(100, 500, progress(time, drag.start, drag.duration));
	return { x, y, scale: 1 - pressure * 0.12, sliderX };
}
```

Leave a short gap between arrival and click. A signed `bend` sets the midpoint offset perpendicular to the path in canvas pixels. Drags stay straight, hold pressure, and use the default smooth curve. Pass `easeOut`, `spring`, or a custom curve as the fourth argument to `progress` for other transitions.

## Cut between shots

`sequence([[2, intro], [1.5, detail]])` loops two scene functions. Call `sample(time)` on the sequence to get the active scene and its local time. The optional second argument offsets the loop to start on a specific poster frame. See [gallery.mjs](./gallery.mjs) for a complete example.

## Render the gallery

With Bun, Node 24 and FFmpeg with libx264 installed, run from the repository root.

```sh
bun install
bun run --cwd packages/reel render
```

The renderer draws a mockup using the UI fonts, site mark and Streamline icons. It replaces `apps/web/public/experiments/design-system.mp4` and its JPG poster. Rendering is separate from the web build.
