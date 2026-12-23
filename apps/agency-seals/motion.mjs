import { createCanvas, loadImage } from "@napi-rs/canvas";
import { beatGrid, progress, mix, easeOut } from "@caelinsutch/reel";
import { renderVideo } from "@caelinsutch/reel/render";
import sharp from "sharp";
import { readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../../packages/seals/", import.meta.url);
const { seals } = JSON.parse(readFileSync(new URL("manifest.json", root)));
const canvas = createCanvas(1920, 1080),
	ctx = canvas.getContext("2d");
const grid = beatGrid(120, 60);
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
function text(copy, y, size) {
	ctx.font = size + 'px "Helvetica Neue", Helvetica, sans-serif';
	ctx.fillStyle = "#18191b";
	ctx.textAlign = "center";
	ctx.fillText(copy, 960, y);
}
function renderFrame(t) {
	ctx.globalAlpha = 1;
	ctx.fillStyle = "#fafafa";
	ctx.fillRect(0, 0, 1920, 1080);
	const p = (start, duration) => progress(t, start, duration);
	if (t < 4) {
		const index = [1.5, 2.25, 2.75, 3.25, 3.75].filter((x) => t >= x).length;
		const zoom = p(0.15, 1.16);
		mark(heroes[index], 960, mix(540, 487, zoom), mix(1700, 742, zoom) - 12 * t);
		ctx.globalAlpha = p(0.86, 0.5) * (1 - p(3.5, 0.45));
		text(seals.find((s) => s.slug === heroes[index]).name, 978, 36);
		return;
	}
	const pull = p(4, 2.4),
		slide = p(5.2, 4.2),
		end = p(8.65, 1.35);
	const pitch = 964 * Math.pow(0.235, pull) * Math.pow(0.63, p(6.2, 2.8));
	for (let j = -6; j <= 10; j++)
		for (let i = -9; i <= 17; i++) {
			const x = 960 + (i - 7 * slide) * pitch,
				y = 540 + (j - 3 * slide) * pitch - 101 * (1 - pull);
			if (x < -pitch || x > 1920 + pitch || y < -pitch || y > 1080 + pitch) continue;
			const d = Math.hypot(x - 960, y - 540);
			ctx.globalAlpha = (i === 0 && j === 0 ? 1 : p(4, 0.48)) * (1 - p(8.5 + d * 0.00066, 0.62));
			if (!ctx.globalAlpha) continue;
			const slug =
				i === 0 && j === 0 ? "state" : marks[((i + 17 * j + 500) * 37) % marks.length].slug;
			mark(slug, x, y, pitch * 0.72);
		}
	ctx.globalAlpha = end;
	const rise = progress(t, 9, 0.95, easeOut);
	for (let i = 0; i < 5; i++) {
		const a = progress(t, 9 + i * 0.07, 0.65, easeOut);
		ctx.globalAlpha = a;
		mark(heroes[i], 960 + (i - 2) * 132 * a, 380 + 60 * (1 - a), 108);
	}
	ctx.globalAlpha = rise;
	text("Agency Seals", 600 + 36 * (1 - rise), 112);
	ctx.globalAlpha = p(9.55, 0.65);
	text("agency-seals.caelinsutch.com", 688, 36);
}
const target = new URL("./dist-motion/", import.meta.url);
mkdirSync(target, { recursive: true });
await renderVideo({ canvas, duration: 12, grid, renderFrame }, target, "agency-seals");
