import { createCanvas, GlobalFonts, Path2D, loadImage } from "@napi-rs/canvas";
import { icons } from "@iconify-json/streamline-flex";
import { readFileSync } from "node:fs";
import { beatGrid, cursor, progress, easeOut, spring, sequence } from "@caelinsutch/reel";
import postcss from "postcss";
export const grid = beatGrid(120, 60);
const { beat } = grid;
const fonts = readFileSync(new URL("../fonts.sha256", import.meta.url), "utf8")
	.trim()
	.split("\n");
for (const [file, font] of [
	["helvetica-now-text-400", "Text"],
	["helvetica-now-text-500", "Medium"],
]) {
	const path = fonts.find((row) => row.includes("/" + file + ".")).split(/\s+/)[1];
	if (!GlobalFonts.register(readFileSync(new URL("../" + path, import.meta.url)), font)) {
		throw Error("Cannot load " + file);
	}
}
if (
	!GlobalFonts.register(
		readFileSync(new URL("../fonts/newsreader-regular.woff2", import.meta.url)),
		"Newsreader",
	)
) {
	throw Error("Cannot load Newsreader");
}
const mark = new Path2D(
	readFileSync(new URL("../../../apps/web/public/favicon.svg", import.meta.url), "utf8").match(
		/ d="([^"]+)"/,
	)[1],
);
export const canvas = createCanvas(960, 720);
const c = canvas.getContext("2d"),
	ink = "#151515",
	ash = "#f3f3f3",
	grey = "#666",
	pi = Math.PI;
function rect(x, y, w, h, r, color, outline) {
	c.beginPath();
	c.roundRect(x, y, w, h, r);
	c.fillStyle = color;
	c.fill();
	if (outline) {
		c.strokeStyle = outline;
		c.lineWidth = 1;
		c.stroke();
	}
}
function text(s, x, y, size, font = "Text", color = ink, align = "left") {
	c.font = size + "px " + font;
	c.fillStyle = color;
	c.textAlign = align;
	c.fillText(s, x, y);
}
function paintPath(path, color) {
	c.fillStyle = color;
	c.fill(path);
}
function sun(x, y, w, color) {
	c.save();
	c.translate(x, y);
	c.scale(w / 48, w / 48);
	paintPath(mark, color);
	c.restore();
}
function shadow(blur, y, alpha) {
	c.shadowColor = "rgba(0,0,0," + alpha + ")";
	c.shadowOffsetY = y;
	c.shadowBlur = blur;
}
function move(x, y, r, fn) {
	c.save();
	c.translate(x, y);
	c.rotate(r);
	fn();
	c.restore();
}
function layer(a, fn) {
	if (a <= 0) {
		return;
	}
	c.save();
	c.globalAlpha *= a;
	fn();
	c.restore();
}
function line(path, w = 3, color = ink) {
	c.strokeStyle = color;
	c.lineWidth = w;
	c.lineCap = "round";
	c.lineJoin = "round";
	c.stroke(new Path2D(path));
}
function search(t, showButton = true) {
	const E = (start, duration) => progress(t, start, duration);
	const result = E(0.46, 0.32) - E(beat(2.5), 0.28),
		open = E(beat(2.5), 0.28);
	const hover = E(1.05, 0.12),
		toggle = 1 - E(beat(4), 0.18);
	const w = 626 + 76 * open,
		h = 110 + 200 * result + 380 * open,
		x = (960 - w) / 2,
		y = (720 - h) / 2,
		r = 55 - 20 * result - 14 * open;
	c.fillStyle = "#f7f7f7";
	c.fillRect(0, 0, 960, 720);
	c.save();
	shadow(40, 17, 0.075);
	rect(x, y, w, h, r, "#fff");
	shadow(8, 3, 0.035);
	rect(x, y, w, h, r, "white", "#eee");
	c.restore();
	c.save();
	c.beginPath();
	c.roundRect(x, y, w, h, r);
	c.clip();
	const query = "Button".slice(0, [0.24, 0.35, 0.45, 0.59, 0.66, 0.76].filter((s) => t > s).length);
	const search = 1 - E(beat(2.5), 0.14);
	layer(search, () => {
		move(x + 44, y + 39, 0, () => {
			c.beginPath();
			c.arc(13, 13, 13, 0, 2 * pi);
			c.strokeStyle = grey;
			c.lineWidth = 3.5;
			c.stroke();
			line("M23 23L34 34", 3.5, grey);
		});
		text(query || "Search components", x + 104, y + 67, 33, "Text", query ? ink : "#888");
		c.font = "33px Text";
		layer((1 - E(2, 0.22)) * (0.6 + 0.4 * Math.sin(t * 10)), () =>
			rect(x + 103 + c.measureText(query).width, y + 36, 3, 40, 1, ink),
		);
		sun(x + w - 85, y + 32, 45, ink);
		layer(result, () => {
			rect(x + 35, y + 105, w - 70, 1, 0, "#ddd");
			rect(
				x + 19,
				y + 120,
				w - 38,
				84,
				22,
				"rgb(" +
					Array(3)
						.fill(Math.round(253 - 12 * hover))
						.join(",") +
					")",
			);
			rect(x + 46, y + 151, 39, 22, 11, "white", ink);
			rect(x + 55, y + 160, 21, 3, 1, ink);
			text("Button", x + 107, y + 173, 31, "Medium");
			move(x + w - 78, y + 150, 0, () => line("M23 1V14H0M8 6L0 14L8 22", 3, grey));
			rect(x + 47, y + 236, 36, 36, 10, ash);
			text("Aa", x + 52, y + 262, 21, "Medium");
			text("Button label", x + 107, y + 265, 30);
			text("Typography", x + w - 45, y + 264, 23, "Text", grey, "right");
		});
	});
	layer(E(beat(2.5) + 0.06, 0.16), () => {
		sun(x + 42, y + 39, 47, ink);
		text("Caelin Design System", x + 108, y + 75, 32, "Medium");
		rect(x + w - 98, y + 33, 62, 62, 31, ash);
		move(x + w - 67, y + 64, 0, () => line("M-10 -10L10 10M10 -10L-10 10", 3.4));
		rect(x + 41, y + 121, w - 82, 1, 0, "#e5e5e5");
		text("Button", x + 43, y + 192, 33, "Medium");
		rect(x + 293, y + 145, 369, 68, 35, ash);
		c.save();
		shadow(6, 2, 0.11);
		rect(x + 299 + 164 * toggle, y + 151, 164 + 29 * toggle, 56, 30, "white");
		c.restore();
		text("Primary", x + 381, y + 188, 26, "Medium", toggle > 0.5 ? grey : ink, "center");
		text("Secondary", x + 559, y + 188, 26, "Medium", toggle > 0.5 ? ink : grey, "center");
		layer(showButton ? E(beat(2.5) + 0.14, 0.16) : 0, () => {
			const sz = 0.87 + 0.13 * E(beat(2.5) + 0.14, 0.21);
			move(480, y + 341, 0, () => {
				c.scale(sz, sz);
				const v = Math.round(21 + 216 * toggle),
					q = v < 125 ? 255 : 21,
					fg = "rgb(" + [q, q, q].join(",") + ")";
				const bw = 316;
				c.save();
				shadow(25, 11, 0.12 * (1 - toggle));
				rect(-bw / 2, -54, bw, 108, 54, "rgb(" + [v, v, v].join(",") + ")");
				c.restore();
				text("Continue", -28, 13, 39, "Medium", fg, "center");
				move(80, -1, 0, () => line("M0 0H33 M18 -15L33 0L18 15", 4, fg));
			});
		});
	});
	c.restore();
}
const names =
	"home-2 camera-1 music-note-circle flash-3 cloud user-circle-single blank-calendar flower heart star-circle bell earth-1 sun link-chain smiley-blessed bookmark mail-send-envelope copy-2 download-arrow phone".split(
		" ",
	);
const shapes = {};
for (const name of names) {
	const d = icons.icons[name];
	if (!d) {
		throw Error(name);
	}
	const svg =
		'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 14 14">' +
		d.body.replaceAll("currentColor", ink) +
		"</svg>";
	shapes[name] = await loadImage(Buffer.from(svg));
}
function icon(name, x, y, w) {
	c.drawImage(shapes[name], x - w / 2, y - w / 2, w, w);
}
function panel(x, y, w, h, r = 38, col = "white") {
	c.save();
	shadow(32, 12, 0.077);
	rect(x, y, w, h, r, col);
	shadow(4, 2, 0.052);
	rect(x, y, w, h, r, col);
	c.restore();
}
function scale(x, y, z, fn) {
	c.save();
	c.translate(x, y);
	c.scale(z, z);
	c.translate(-x, -y);
	fn();
	c.restore();
}
function pointer(track, time, opacity = 1) {
	const { x, y, pressure } = track(time);
	layer(opacity, () =>
		move(x, y, -0.14, () => {
			const z = 1.18 - 0.15 * pressure;
			c.scale(z, z);
			shadow(5, 3, 0.18);
			const arrow = new Path2D("M0 0L9 44L18 31L31 47L39 41L26 25L42 20Z");
			c.lineJoin = "round";
			c.lineWidth = 7;
			c.strokeStyle = "white";
			c.stroke(arrow);
			shadow(0, 0, 0);
			paintPath(arrow, ink);
		}),
	);
}
function toggle(x, y, k) {
	const v = Math.round(218 - 197 * k);
	rect(x, y, 122, 70, 35, "rgb(" + [v, v, v].join(",") + ")");
	c.save();
	shadow(5, 2, 0.13);
	rect(x + 6 + 52 * k, y + 6, 58, 58, 29, "white");
	c.restore();
}
function check(x, y, k) {
	rect(x, y, 58, 58, 16, "white", "#aaa");
	layer(k, () => {
		rect(x, y, 58, 58, 16, ink);
		move(x + 29, y + 29, 0, () => {
			c.scale(k, k);
			line("M-14 0L-4 10L14 -10", 5, "white");
		});
	});
}
// Cursor starts and destinations are in the same 960 x 720 space as the artwork.
const findButton = cursor(
	{ x: 821, y: 509 },
	[
		{ start: 0.53, duration: 0.6, x: 563, y: 368, bend: 38 },
		{ start: 1.39, duration: 0.49, x: 546, y: 294, bend: -16 },
	],
	[beat(2.5), beat(4)],
);
const confirm = cursor(
	{ x: 546, y: 294 },
	[{ start: 0, duration: 0.4, x: 632, y: 385, bend: -16 }],
	[beat(1)],
);
const radius = { start: beat(2.5), duration: beat(1), x: 704, y: 515, drag: true };
const adjust = cursor(
	{ x: 453, y: 343 },
	[
		{ start: 0.02, duration: 0.39, x: 262, y: 238 },
		{ start: 0.63, duration: 0.48, x: 272, y: 515, bend: -27 },
		radius,
	],
	[beat(1)],
);
const days = { start: beat(3), duration: beat(1.5), x: 632, y: 411, drag: true };
const dates = cursor(
	{ x: 789, y: 377 },
	[
		{ start: 0, duration: 0.4, x: 705, y: 131, bend: -20 },
		{ start: 0.74, duration: 0.55, x: 328, y: 411, bend: 30 },
		days,
	],
	[beat(1)],
);
const chooseIcons = cursor(
	{ x: 740, y: 503 },
	[
		{ start: 0.08, duration: 0.55, x: 639, y: 302 },
		{ start: 0.88, duration: 0.5, x: 498, y: 447, bend: 14 },
	],
	[beat(1.5), beat(3)],
);
const appearance = cursor(
	{ x: 492, y: 372 },
	[{ start: 0.04, duration: 0.61, x: 742, y: 490, bend: -35 }],
	[beat(1.5)],
);
function gallery(t) {
	const zoom = 1 + 0.1 * progress(t, 0.57, 0.62) - 0.1 * progress(t, beat(2.5), 0.28);
	scale(480, 360, zoom, () => {
		search(t);
		pointer(findButton, t, progress(t, 0.58, 0.2));
	});
}
function button(t) {
	const E = (s, d) => progress(t, s, d);
	const k = E(beat(1), 0.24),
		w = 552 - 168 * k;
	const push = progress(t, 0, 0.24, easeOut);
	if (push < 1) {
		search(3, false);
		layer(push, () => rect(0, 0, 960, 720, 0, "#f7f7f7"));
	}
	move(0, 96 * (1 - push), 0, () =>
		scale(
			480,
			360,
			((316 + 236 * push) / 552) * (1 - 0.08 * (E(beat(1) - 0.08, 0.08) - E(beat(1) + 0.03, 0.15))),
			() => {
				panel(480 - w / 2, 266, w, 188, 94, ink);
				layer(1 - E(beat(1), 0.115), () => {
					text("Continue", 433, 384 - 38 * k, 67, "Medium", "white", "center");
					move(620, 360, 0, () => line("M0 0H53 M27 -26L53 0L27 26", 7, "white"));
				});
				layer(E(beat(1) + 0.08, 0.13), () => {
					text("Done", 438, 384 + 36 * (1 - k), 67, "Medium", "white", "center");
					move(553, 355, 0, () => line("M0 4L20 24L64 -20", 8, "white"));
				});
			},
		),
	);
	pointer(confirm, t, 1 - E(0.78, 0.19));
}
function controls(t) {
	const E = (s, d) => progress(t, s, d);
	const tiles = [
		[128, 127, 333, 205],
		[489, 127, 343, 205],
		[128, 360, 704, 231],
	];
	for (const [i, [x, y, w, h]] of tiles.entries()) {
		const k = progress(t, i * 0.045 - 0.055, 0.38, spring);
		if (k <= 0) {
			continue;
		}
		scale(x + w / 2, y + h / 2, 0.8 + 0.2 * k, () => {
			panel(x, y, w, h);
			if (i === 0) {
				const n = E(beat(1), 0.18);
				toggle(x + 54, y + 67, n);
				check(x + 216, y + 73, n);
			} else if (i === 1) {
				rect(x + 36, y + 58, 271, 89, 45, ash);
				move(x + 81, y + 103, 0, () => line("M-12 0H12", 4));
				text("1", x + 168, y + 116, 39, "Medium", ink, "center");
				rect(x + 226, y + 67, 72, 72, 36, ink);
				move(x + 262, y + 103, 0, () => line("M-14 0H14M0 -14V14", 4, "white"));
			} else {
				const a = E(radius.start, radius.duration);
				text("Radius", x + 45, y + 74, 34, "Medium");
				text(Math.round(8 + 36 * a) + " px", x + w - 44, y + 74, 30, "Text", grey, "right");
				rect(x + 48, y + 149, 608, 11, 6, "#ddd");
				rect(x + 48, y + 149, 96 + 432 * a, 11, 6, ink);
				panel(x + 119 + 432 * a, y + 130, 50, 50, 25);
				rect(x + 306, y + 24, 94, 81, 8 + 32 * a, ink);
			}
		});
	}
	pointer(adjust, t, 1 - E(radius.start + radius.duration, 0.15));
}
function calendar(t) {
	const E = (s, d) => progress(t, s, d);
	const month = E(beat(1), 0.29),
		range = E(days.start, days.duration);
	scale(480, 360, 0.91 + 0.09 * progress(t, -0.02, 0.36, spring), () => {
		panel(178, 56, 604, 608, 40);
		for (let j = 0; j < 2; j++) {
			const o = j ? E(beat(1) + 0.13, 0.14) : 1 - E(beat(1), 0.13);
			layer(o, () => text(["May 2026", "June 2026"][j], 223, 140 + (j - month) * 60, 40, "Medium"));
		}
		move(617, 124, 0, () => line("M6 -12L-6 0L6 12"));
		scale(702, 124, 1 - 0.1 * (E(beat(1) - 0.07, 0.07) - E(beat(1) + 0.03, 0.15)), () => {
			rect(671, 93, 62, 62, 31, ash);
			move(702, 124, 0, () => line("M-6 -12L6 0L-6 12"));
		});
		for (let i = 0; i < 7; i++) {
			text("SMTWTFS"[i], 252 + i * 76, 218, 26, "Medium", grey, "center");
		}
		c.save();
		c.beginPath();
		c.rect(199, 233, 562, 408);
		c.clip();
		for (let j = 0; j < 2; j++) {
			const left = (j - month) * 575;
			if (j && t > days.start - 0.08) {
				rect(328, 377, 304 * range + 1, 60, 0, "#eee");
			}
			for (let d = 1; d <= (j ? 30 : 31); d++) {
				const index = d - 1 + (j ? 1 : 5),
					x = 252 + 76 * (index % 7) + left,
					y = 271 + 68 * Math.floor(index / 7);
				const selected =
					j &&
					(d === 15
						? E(days.start - 0.08, 0.13)
						: d === 19
							? E(days.start + days.duration - 0.05, 0.14)
							: 0);
				if (selected) {
					rect(
						x - 31 * selected,
						y - 31 * selected,
						62 * selected,
						62 * selected,
						31 * selected,
						ink,
					);
				}
				text("" + d, x, y + 10, 29, "Text", selected > 0.4 ? "white" : ink, "center");
			}
		}
		c.restore();
		pointer(dates, t, 1 - E(days.start + days.duration, 0.15));
	});
}
// Resolve the upper bound of fluid type tokens at the default 16px root size.
const sizes = new Map();
postcss
	.parse(readFileSync(new URL("../src/theme.css", import.meta.url), "utf8"))
	.walkDecls(/^--text-/, ({ prop, value }) => {
		const match = /([0-9.]+)rem\)?$/.exec(value);
		if (match) {
			sizes.set(prop.slice(7), Number(match[1]) * 16);
		}
	});
const ramp = [
	["heading-l", "Heading L", "Newsreader"],
	["heading-m", "Heading M", "Newsreader"],
	["heading-s", "Heading S", "Text"],
	["body-m", "Body M", "Text"],
	["label-s", "Label S", "Text"],
].map(([token, label, face]) => {
	const size = sizes.get(token);
	if (!size) {
		throw Error("Missing type size: " + token);
	}
	return { label, face, size };
});
function typography(t) {
	panel(94, 54, 772, 612, 40);
	text("Typography", 144, 128, 34, "Medium");
	text("Desktop", 816, 126, 26, "Text", grey, "right");
	rect(144, 161, 672, 1, 0, "#ddd");
	let y = 185;
	for (const [i, { label, face, size }] of ramp.entries()) {
		const enter = progress(t, beat(i * 0.5), 0.28, easeOut);
		const height = size * 1.65 + 34;
		const center = y + height / 2;
		layer(enter, () =>
			move(0, 24 * (1 - enter), 0, () => {
				text(label, 144, center + size * (face === "Newsreader" ? 0.42 : 0.54), size * 1.65, face);
				text(size + " px", 816, center + 9, 26, "Text", grey, "right");
			}),
		);
		y += height;
	}
}
function symbols(t) {
	for (let i = 0; i < 20; i++) {
		const x = 480 + ((i % 5) - 2) * 141,
			y = 360 + (Math.floor(i / 5) - 1.5) * 140;
		const p = progress(t, 0.04 * ((i % 5) + Math.floor(i / 5)) - 0.12, 0.4, spring);
		if (p < 0.01) {
			continue;
		}
		const chosen =
			i === 8 ? progress(t, beat(1.5), 0.12) : i === 12 ? progress(t, beat(3), 0.12) : 0;
		scale(x, y, p * (1 + chosen * 0.035), () => {
			panel(x - 61, y - 61, 122, 122, 31, chosen > 0.5 ? ink : "white");
			if (chosen > 0.5) {
				c.filter = "invert(1)";
			}
			icon(names[i], x, y, 60);
			c.filter = "none";
		});
	}
	pointer(chooseIcons, t, 1 - progress(t, 1.78, 0.16));
}
function themeSwitch(t) {
	const theme = progress(t, beat(1.5), 0.35),
		z = 0.96 + 0.04 * progress(t, 0, 0.17, easeOut);
	function draw(dark) {
		const col = dark ? "white" : ink,
			bg = dark ? ink : "#f7f7f7",
			paper = dark ? "#303030" : "white",
			muted = dark ? "#555" : ash;
		rect(0, 0, canvas.width, canvas.height, 0, bg);
		scale(480, 360, z, () => {
			panel(123, 132, 714, 456, 40, paper);
			sun(169, 178, 55, col);
			text("Caelin Design System", 246, 220, 39, "Medium", col);
			rect(167, 271, 622, 1, 0, dark ? "#555" : "#ddd");
			text("Notifications", 169, 353, 32, "Text", col);
			toggle(664, 307, 1);
			text("Appearance", 169, 496, 32, "Text", col);
			rect(599, 440, 188, 86, 44, muted);
			panel(606 + 102 * theme, 447, 72, 72, 36);
			if (dark) {
				c.filter = "invert(1)";
			}
			icon("sun", 642, 483, 38);
			c.filter = "none";
			c.beginPath();
			c.moveTo(747, 464);
			c.bezierCurveTo(721, 467, 725, 509, 755, 501);
			c.quadraticCurveTo(763, 499, 765, 492);
			c.quadraticCurveTo(739, 494, 747, 464);
			c.fillStyle = ink;
			c.fill();
		});
	}
	draw(false);
	if (theme > 0) {
		c.save();
		c.beginPath();
		c.arc(745, 484, 907 * theme, 0, 2 * pi);
		c.clip();
		draw(true);
		c.restore();
	}
	pointer(appearance, t, 1 - progress(t, 1.05, 0.23));
	const close = progress(t, beat(2.5), 0.24, easeOut);
	if (close > 0) {
		c.save();
		c.beginPath();
		c.arc(480, 360, 619 * close, 0, 2 * pi);
		c.clip();
		search(0);
		c.restore();
	}
}
// Seven bars. Open on the first frame of the Continue close-up.
const shots = [
	[beat(5), gallery],
	[beat(2), button],
	[beat(4), controls],
	[beat(5), calendar],
	[beat(5), typography],
	[beat(4), symbols],
	[beat(3), themeSwitch],
];
const reel = sequence(shots, shots[0][0]);
export const duration = reel.duration;
export function renderFrame(time) {
	const frame = reel.sample(time);
	rect(0, 0, 960, 720, 0, "#f7f7f7");
	frame.scene(frame.time);
}
