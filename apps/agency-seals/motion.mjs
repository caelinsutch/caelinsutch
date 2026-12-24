import { createCanvas, loadImage } from "@napi-rs/canvas";
import { beatGrid, progress, mix } from "@caelinsutch/reel";
import { renderVideo } from "@caelinsutch/reel/render";
import sharp from "sharp";
import { readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../../packages/seals/", import.meta.url);
const { seals } = JSON.parse(readFileSync(new URL("manifest.json", root)));
const canvas = createCanvas(1920, 1080),
	ctx = canvas.getContext("2d");
const grid = beatGrid(150, 60);
const { beat } = grid;
const heroes = ["interior", "treasury", "justice", "energy", "commerce", "state"];
const images = new Map();
for (const { slug, asset } of seals) {
	const size = heroes.includes(slug) ? 1800 : 400;
	const file = fileURLToPath(new URL("assets/" + asset.split("/").pop(), root));
	const png = await sharp(file, { density: asset.endsWith(".svg") ? 150 : 72 })
		.resize(size, size, { fit: "contain", background: "#ffffff00" })
		.png()
		.toBuffer();
	images.set(slug, await loadImage(png));
}
const marks = seals.filter((s) => s.license === "Public domain" && !heroes.includes(s.slug));
function mark(slug, x, y, size) {
	ctx.drawImage(images.get(slug), x - size / 2, y - size / 2, size, size);
}
// The first and last frames share one camera path through the wide field.
// Sample the opening as the continuation of the previous lap.
const cuts = [2, 2.75, 3.5, 4, 4.5].map(beat);
const reveal = beat(5.25);
const duration = beat(18);
const wide = 132;
const close = 694 / 0.72;
const pullCurve = (x) => 1 - (1 - x) ** 4 * (1 + 4 * x);

function renderFrame(time) {
	ctx.globalAlpha = 1;
	ctx.fillStyle = "#fafafa";
	ctx.fillRect(0, 0, 1920, 1080);
	if (time >= cuts[0] && time < reveal) {
		const index = cuts.filter((cut) => time >= cut).length;
		mark(heroes[index], 960, 540, mix(742, 694, (time - cuts[0]) / (reveal - cuts[0])));
		return;
	}
	const t = (time < cuts[0] ? time + duration : time) - reveal;
	const lap = duration - reveal;
	const slide = progress(t, beat(1.5), lap + beat(0.5));
	const pull = progress(t, 0, beat(4), pullCurve);
	const push = progress(t, lap, beat(1.75));
	const pitch =
		close *
		Math.pow(0.235, pull) *
		Math.pow(wide / (close * 0.235), progress(t, beat(4), beat(6))) *
		Math.pow(742 / (wide * 0.72), push);
	const cx = 12 * slide,
		cy = 5 * slide;
	const columns = Math.ceil(960 / pitch + 0.5),
		rows = Math.ceil(540 / pitch + 0.5);
	for (let j = Math.floor(cy) - rows; j <= Math.ceil(cy) + rows; j++)
		for (let i = Math.floor(cx) - columns; i <= Math.ceil(cx) + columns; i++) {
			const x = 960 + (i - cx) * pitch,
				y = 540 + (j - cy) * pitch;
			if (x < -pitch / 2 || x > 1920 + pitch / 2 || y < -pitch / 2 || y > 1080 + pitch / 2)
				continue;
			const start = i === 0 && j === 0,
				finish = i === 12 && j === 5;
			ctx.globalAlpha =
				(start ? 1 : progress(t, 0, beat(0.75))) *
				(finish ? 1 : 1 - progress(t, lap + beat(0.85), beat(0.9)));
			if (!ctx.globalAlpha) continue;
			const slug = start
				? "state"
				: finish
					? "interior"
					: marks[((i + 17 * j + 500) * 37) % marks.length].slug;
			mark(slug, x, y, pitch * 0.72);
		}
}
const target = new URL("./dist-motion/", import.meta.url);
mkdirSync(target, { recursive: true });
await renderVideo({ canvas, duration, grid, renderFrame }, target, "agency-seals");
