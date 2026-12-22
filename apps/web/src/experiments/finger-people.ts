// Canvas adaptation of native/finger-people. Browser pointers stay on stage
// after release so a single mouse or keyboard can arrange the whole group.
function getStage() {
	const canvas = document.querySelector("canvas");
	const ctx = canvas?.getContext("2d");
	const announcement = document.querySelector('[role="status"]');
	const pad = document.querySelector<HTMLElement>("#pad");
	if (!pad || !canvas || !ctx || !announcement) {
		throw new Error("Missing Finger People stage");
	}
	return { canvas, ctx, announcement, pad };
}
const { canvas, ctx, announcement, pad } = getStage();
const ink = "#24211e";
const fills = ["#ff6242", "#6697ff", "#ffc322", "#f692be", "#61bd89"];
const dots = fills.map((fill) => {
	const dot = document.createElement("span");
	dot.style.color = fill;
	pad.append(dot);
	return dot;
});
const names = ["Tomato", "Blue", "Flower", "Bunny", "Frog"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const people = fills.map((fill, id) => ({ id, fill, x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 }));
type Person = (typeof people)[number];
const held = new Map<number, Person>();
let selected = people[0];
let stacked = false;
let width = 0,
	height = 0,
	unit = 1;
let previous = 0,
	frame = 0,
	playing = false;
let joined = new Set<number>();
function clamp(n: number, bound: number) {
	return Math.min(bound, Math.max(-bound, n));
}
function schedule() {
	if (!frame) {
		frame = requestAnimationFrame(draw);
	}
}
function reset() {
	held.clear();
	playing = false;
	selected = people[0];
	joined.clear();
	const narrow = stacked;
	for (const p of people) {
		p.x = p.tx = narrow ? (p.id < 3 ? p.id - 1 : p.id - 3.5) * 166 : (p.id - 2) * 162;
		p.y = p.ty = narrow ? (p.id < 3 ? -103 : 103) : 0;
		p.vx = p.vy = 0;
	}
	announcement.textContent = "Five characters ready.";
	schedule();
}
new ResizeObserver(() => {
	const w = canvas.clientWidth,
		h = canvas.clientHeight;
	const ratio = Math.min(devicePixelRatio, 2);
	canvas.width = Math.round(w * ratio);
	canvas.height = Math.round(h * ratio);
	stacked = h > w * 0.78;
	unit = Math.min(w / (stacked ? 540 : 870), h / (stacked ? 420 : 270));
	width = w / unit;
	height = h / unit;
	reset();
}).observe(canvas);
function move(p: Person, x: number, y: number) {
	p.tx = clamp(x, width / 2 - 74);
	p.ty = clamp(y, height / 2 - 84);
	playing = true;
	schedule();
}
function point(event: PointerEvent) {
	if (event.currentTarget === pad) {
		const box = pad.getBoundingClientRect();
		return {
			x: ((event.clientX - box.left - 14) / (box.width - 28) - 0.5) * (width - 148),
			y: ((event.clientY - box.top - 14) / (box.height - 28) - 0.5) * (height - 168),
		};
	}
	const rect = canvas.getBoundingClientRect();
	return {
		x: (event.clientX - rect.left) / unit - width / 2,
		y: (event.clientY - rect.top) / unit - height / 2,
	};
}
for (const surface of [canvas, pad]) {
	surface.onpointerdown = (event: PointerEvent) => {
		if (event.button !== 0) {
			return;
		}
		const { x, y } = point(event);
		const busy = new Set(held.values());
		const distance = (p: Person) =>
			surface === pad
				? Math.hypot(
						((p.tx - x) * (pad.clientWidth - 28)) / (width - 148),
						((p.ty - y) * (pad.clientHeight - 28)) / (height - 168),
					)
				: Math.hypot(p.x - x, p.y - y);
		const nearest = people.filter((p) => !busy.has(p)).sort((a, b) => distance(a) - distance(b))[0];
		if (!nearest) {
			return;
		}
		selected = nearest;
		held.set(event.pointerId, nearest);
		surface.setPointerCapture(event.pointerId);
		move(nearest, x, y);
	};
	surface.onpointermove = (event: PointerEvent) => {
		const p = held.get(event.pointerId);
		if (p) {
			const { x, y } = point(event);
			move(p, x, y);
		}
	};
	surface.onlostpointercapture = (event: PointerEvent) => {
		held.delete(event.pointerId);
		schedule();
	};
}
canvas.onfocus = schedule;
canvas.onblur = schedule;
canvas.onkeydown = (event) => {
	const step = event.shiftKey ? 48 : 22;
	switch (event.key) {
		case " ":
			selected = people[(selected.id + 1) % people.length];
			announcement.textContent = names[selected.id] + " selected.";
			schedule();
			break;
		case "ArrowLeft":
			move(selected, selected.tx - step, selected.ty);
			break;
		case "ArrowRight":
			move(selected, selected.tx + step, selected.ty);
			break;
		case "ArrowUp":
			move(selected, selected.tx, selected.ty - step);
			break;
		case "ArrowDown":
			move(selected, selected.tx, selected.ty + step);
			break;
		case "r":
			reset();
			break;
		default:
			return;
	}
	event.preventDefault();
};
document.querySelector("#reset")?.addEventListener("click", reset);

function advance(dt: number) {
	for (const p of people) {
		p.vx += ((p.tx - p.x) * 430 - p.vx * 34) * dt;
		p.vy += ((p.ty - p.y) * 430 - p.vy * 34) * dt;
		p.x = reduced.matches ? p.tx : p.x + p.vx * dt;
		p.y = reduced.matches ? p.ty : p.y + p.vy * dt;
	}
	for (let pass = 0; pass < 5; pass++) {
		for (const a of people) {
			for (const b of people.slice(a.id + 1)) {
				const dx = b.x - a.x,
					dy = b.y - a.y,
					d = Math.hypot(dx, dy);
				if (d >= 123) {
					continue;
				}
				const shift = (123 - d) / 2;
				const sx = d < 0.01 ? shift : (dx / d) * shift,
					sy = d < 0.01 ? 0 : (dy / d) * shift;
				a.x = clamp(a.x - sx, width / 2 - 72);
				b.x = clamp(b.x + sx, width / 2 - 72);
				a.y = clamp(a.y - sy, height / 2 - 80);
				b.y = clamp(b.y + sy, height / 2 - 80);
			}
		}
	}
}
type Point = { x: number; y: number };
function oval(x: number, y: number, w: number, h: number, fill = ink) {
	ctx.beginPath();
	ctx.ellipse(x, y, w / 2, h / 2, 0, 0, 2 * Math.PI);
	ctx.fillStyle = fill;
	ctx.fill();
}
function curve(x: number, y: number, cx: number, cy: number, ex: number, ey: number, line = 4) {
	ctx.beginPath();
	ctx.moveTo(x, y);
	ctx.bezierCurveTo(cx, cy, cx, cy, ex, ey);
	ctx.lineWidth = line;
	ctx.lineCap = "round";
	ctx.strokeStyle = ink;
	ctx.stroke();
}
function paint(p: Person, time: number, hands: Map<number, Point>) {
	ctx.save();
	ctx.translate(p.x, p.y);
	const phase = time * 3 + p.id * 1.7;
	const run = reduced.matches ? 0 : Math.min(1, Math.hypot(p.vx, p.vy) / 250);
	const bounce = Math.sin(phase) * 3 + run * Math.abs(Math.sin(time * 15)) * 8;
	oval(0, 72, 85, 10, ink + "1a");
	for (const sign of [-1, 1]) {
		const foot = sign * (19 + run * Math.cos(time * 15) * 14);
		const y = 66 - Math.max(0, sign * Math.sin(time * 15)) * run * 19;
		curve(sign * 16, 25 - bounce, foot + sign * 4, y - 14, foot, y, 5);
		oval(foot + sign * 4, y, 21, 11);
		const hand = hands.get(p.id * 2 + Number(sign > 0));
		const hx = hand ? hand.x - p.x : sign * 67;
		const hy = hand
			? hand.y - p.y
			: p.id === 0 && sign < 0
				? -34 - Math.sin(phase * 2) * 10
				: 23 - Math.sin(phase) * 9;
		curve(sign * 32, -bounce, sign * 56, hy * 0.2 + 9, hx, hy, 5);
		oval(hx, hy, 12, 12);
	}
	ctx.translate(0, -bounce);
	ctx.rotate(clamp(p.vx / 1550, 0.32) - Math.sin(phase) * 0.055);
	ctx.fillStyle = p.fill;
	switch (p.id) {
		case 0:
			oval(0, -2, 104, 108, p.fill);
			for (const i of [-1, 0, 1]) {
				curve(i * 7, -52, i * 8, -62, i * 13, -68 + Math.abs(i) * 5, 3);
			}
			break;
		case 1:
			ctx.beginPath();
			ctx.roundRect(-44, -77, 88, 128, 42);
			ctx.fill();
			break;
		case 2:
			for (let i = 0; i < 8; i++) {
				const a = (i * Math.PI) / 4;
				oval(Math.cos(a) * 39, Math.sin(a) * 39, 48, 48, p.fill);
			}
			oval(0, 0, 86, 86, p.fill);
			break;
		case 3:
			ctx.beginPath();
			ctx.roundRect(-52, -49, 104, 99, 23);
			ctx.fill();
			oval(-30, -45, 43, 49, p.fill);
			oval(30, -45, 43, 49, p.fill);
			break;
		default:
			oval(0, 6, 119, 92, p.fill);
			oval(-24, -25, 52, 56, p.fill);
			oval(24, -25, 52, 56, p.fill);
	}
	for (const s of [-1, 1]) {
		const x = s * (p.id === 4 ? 24 : 15),
			y = p.id === 4 ? -22 : -10;
		if (p.id === 1 || p.id === 4) {
			oval(x, y, 28, 32, "#fff");
		}
		oval(x + clamp(p.vx / 100, 5), y, 10, phase % 11 < 0.34 ? 2 : 16);
		if (p.id === 2 || p.id === 3) {
			oval(s * 30, 5, 14, 8, "#f26757");
		}
	}
	const w = p.id === 4 ? 24 : 12;
	if (run > 0.7) {
		oval(0, 12, 12, 17);
	} else {
		curve(-w, 7, 0, hands.has(p.id * 2) || hands.has(p.id * 2 + 1) ? 27 : 19, w, 7, 3.6);
	}
	ctx.restore();
}
const heart = new Path2D("M0 10C23 -6 7 -16 0 -6C-7 -16 -23 -6 0 10");
function draw(ms: number) {
	frame = 0;
	if (!canvas.hasAttribute("data-ready")) {
		canvas.dataset.ready = "";
	}
	const time = reduced.matches ? 1 : ms / 1000;
	if (!playing && !reduced.matches) {
		for (const p of people) {
			const row = stacked ? (p.id < 3 ? -103 : 103) : 0;
			p.ty =
				row + Math.min(45, height / 2 - 84 - Math.abs(row)) * Math.sin(time * 1.9 - p.id * 1.2);
		}
	}
	advance(Math.min(0.033, (ms - previous) / 1000));
	previous = ms;
	ctx.setTransform(
		canvas.width / width,
		0,
		0,
		canvas.height / height,
		canvas.width / 2,
		canvas.height / 2,
	);
	ctx.clearRect(-width / 2, -height / 2, width, height);
	const hands = new Map<number, Point>();
	const pairs = new Set<number>();
	const sorted = people.toSorted((a, b) => a.x - b.x);
	for (const [index, a] of sorted.entries()) {
		const b = sorted
			.slice(index + 1)
			.find((candidate) => Math.abs(candidate.y - a.y) < 122 && !hands.has(candidate.id * 2));
		if (!b) {
			continue;
		}
		const key = 2 ** a.id + 2 ** b.id,
			margin = joined.has(key) ? 12 : 0;
		if (Math.hypot(a.x - b.x, a.y - b.y) >= 195 + margin || Math.abs(a.y - b.y) >= 110 + margin) {
			continue;
		}
		pairs.add(key);
		const joint = {
			x: (a.x + b.x) / 2,
			y: (a.y + b.y) / 2 + (playing ? -14 - Math.sin(time * 6) * 9 : 14),
		};
		hands.set(a.id * 2 + 1, joint);
		hands.set(b.id * 2, joint);
		if (playing) {
			ctx.save();
			ctx.translate(joint.x, Math.max(-height / 2 + 14, joint.y - 78 - Math.sin(time * 5) * 4));
			ctx.fillStyle = "#f74036";
			// oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- Canvas Path2D overload.
			ctx.fill(heart);
			ctx.restore();
		}
	}
	if (playing && pairs.size !== joined.size) {
		announcement.textContent = pairs.size + " pairs holding hands.";
	}
	joined = pairs;
	for (const person of people) {
		paint(person, time, hands);
		const dot = dots[person.id];
		dot.style.left = "calc(50% + (100% - 28px) * " + person.tx / (width - 148) + ")";
		dot.style.top = "calc(50% + (100% - 28px) * " + person.ty / (height - 168) + ")";
		dot.classList.toggle(
			"active",
			Array.from(held.values()).includes(person) ||
				(canvas.matches(":focus-visible") && person === selected),
		);
	}
	if (canvas.matches(":focus-visible")) {
		ctx.beginPath();
		ctx.arc(selected.x, selected.y, 76, 0, Math.PI * 2);
		ctx.lineWidth = 3;
		ctx.strokeStyle = ink;
		ctx.stroke();
	}
	if (!reduced.matches) {
		schedule();
	}
}
reduced.addEventListener("change", schedule);
