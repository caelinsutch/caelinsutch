# @caelinsutch/motion

Use this private workspace package for time-based animation in a browser or an offline render. It has no runtime dependencies. Add `"@caelinsutch/motion": "workspace:*"` to the consuming app.

## Move a cursor

All times are in seconds. Sample the same track at `frame / fps` for video or elapsed milliseconds divided by 1000 for a browser animation.

```ts
import { cursor, mix, progress } from "@caelinsutch/motion";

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
bun run --cwd packages/motion render
```

The renderer draws a mockup using the UI fonts, site mark and Streamline icons. It replaces `apps/web/public/experiments/design-system.mp4` and its JPG poster. Rendering is separate from the web build.
