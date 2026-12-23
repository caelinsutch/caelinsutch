import { renderVideo } from "@caelinsutch/reel/render";
import { canvas, duration, grid, renderFrame } from "./gallery.mjs";

await renderVideo(
	{ canvas, duration, grid, renderFrame },
	new URL("../../../apps/web/public/experiments/", import.meta.url),
	"design-system",
);
