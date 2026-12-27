import { marble } from "./stone";
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (t: number, start: number, end: number) => {
	const v = clamp((t - start) / (end - start));
	return v * v * v * (10 + v * (-15 + 6 * v));
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const shapes = [
	[20, 3, 28, 3, 25, 26, 23, 26],
	[9, 8, 16, 5, 21, 26, 19, 27],
	[32, 5, 39, 8, 29, 27, 27, 26],
	[2, 19, 6, 12, 17, 28, 15, 30],
	[42, 12, 46, 19, 33, 30, 31, 28],
	[1, 24, 13, 32, 3, 32],
	[47, 24, 45, 32, 35, 32],
	[6, 35, 42, 35, 42, 39, 6, 39],
	[13, 42, 35, 42, 35, 46, 13, 46],
];
const paths = shapes.map((points) => new Path2D("M" + points.join(" ") + "Z"));

export function preview(frame: HTMLIFrameElement, canvas: HTMLCanvasElement) {
	const c = canvas.getContext("2d");
	const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-study]"));
	const speed = document.querySelector("#speed"),
		replay = document.querySelector("#replay");
	if (!c || !speed || !replay) {
		return;
	}
	const ctx = c;
	let texture: HTMLCanvasElement | undefined;
	const stone = () => (texture ??= marble());
	const animations: Array<Animation> = [];
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const colors = getComputedStyle(document.documentElement);
	const token = (name: string) => colors.getPropertyValue("--" + name).trim();
	const gold = token("gilt-base"),
		glint = token("gilt-glint"),
		shade = token("gilt-shadow");
	let slow = false,
		raf = 0,
		active = false;
	let study = location.hash.slice(1);
	let nodes: Array<HTMLElement> = [];
	function stop() {
		cancelAnimationFrame(raf);
		for (const animation of animations.splice(0)) {
			animation.cancel();
		}
		active = false;
		canvas.classList.remove("loading");
		canvas.hidden = true;
		for (const node of nodes) {
			node.style.removeProperty("opacity");
			node.style.removeProperty("translate");
		}
	}
	function emblem(x: number, y: number, size: number, time: number, opacity: number) {
		ctx.save();
		ctx.globalAlpha = opacity;
		ctx.translate(x, y);
		ctx.scale(size / 48, size / 48);
		ctx.translate(-24, -24);
		const sweep = mix(-18, 67, ease(time, 0, study === "relief" ? 0.47 : 0.64));
		const shine = ctx.createLinearGradient(sweep - 12, 16, sweep + 12, 28);
		for (const [at, color] of [
			[0, shade],
			[0.22, gold],
			[0.47, glint],
			[0.53, "white"],
			[0.66, gold],
			[1, shade],
		] as const) {
			shine.addColorStop(at, color);
		}
		const engraved = study === "engraving";
		for (const [i, path] of paths.entries()) {
			const delay = i >= 7 ? (8 - i) * 0.055 : 0.13 + Math.ceil(i / 2) * 0.067;
			const rise = study === "sunrise" ? ease(time, delay, delay + 0.19) : 1;
			if (!rise) {
				continue;
			}
			ctx.save();
			if (rise < 1) {
				ctx.translate(24, i >= 7 ? 40 : 32);
				ctx.scale(i >= 7 ? rise : 1, i >= 7 ? 1 : rise);
				ctx.translate(-24, i >= 7 ? -40 : -32);
			}
			ctx.lineJoin = "round";
			ctx.fillStyle = shade;
			ctx.shadowColor = "rgba(67,46,12,.32)";
			ctx.shadowBlur = Math.min(35, size * 0.025);
			ctx.shadowOffsetY = Math.min(18, size * 0.014);
			ctx.fill(path);
			ctx.shadowColor = "transparent";
			ctx.clip(path);
			ctx.drawImage(stone(), 0, 0, 48, 48);
			ctx.fillStyle = engraved ? "rgba(97,75,45,.09)" : "rgba(255,255,255,.24)";
			ctx.fill(path);
			const pts = shapes[i];
			for (let k = 0; k < pts.length; k += 2) {
				const next = (k + 2) % pts.length;
				const ax = pts[k],
					ay = pts[k + 1],
					bx = pts[next],
					by = pts[next + 1];
				const length = Math.hypot(bx - ax, by - ay);
				const light = ((bx - ax - (by - ay)) / length) * (engraved ? -1 : 1);
				ctx.beginPath();
				ctx.moveTo(ax, ay);
				ctx.lineTo(bx, by);
				// Light falls across each cut according to its inward normal.
				const bevel = ctx.createLinearGradient(
					ax,
					ay,
					ax - ((by - ay) * 0.7) / length,
					ay + ((bx - ax) * 0.7) / length,
				);
				bevel.addColorStop(0, light > 0 ? gold : shade);
				bevel.addColorStop(0.27, light > 0 ? glint : gold);
				bevel.addColorStop(0.48, light > 0 ? "white" : "rgba(74,43,9,.46)");
				bevel.addColorStop(1, "rgba(244,242,237,0)");
				ctx.lineWidth = 1.4;
				ctx.strokeStyle = bevel;
				ctx.stroke();
			}
			ctx.lineWidth = 0.42;
			ctx.strokeStyle = shine;
			ctx.globalAlpha = opacity * (engraved ? 0.08 + 0.92 * ease(time, 0.03, 0.37) : 0.92);
			ctx.stroke(path);
			ctx.restore();
		}
		ctx.restore();
	}

	function play() {
		stop();
		const doc = frame.contentDocument;
		const mark = doc?.querySelector<HTMLElement>(".gilded-mark");
		if (!doc || !mark) {
			if (doc?.readyState === "complete" && doc.location.pathname !== "/") {
				frame.src = "/";
			}
			return;
		}
		active = true;
		frame.contentWindow?.scrollTo({ top: 0, behavior: "instant" });
		nodes = [
			mark,
			...doc.querySelectorAll<HTMLElement>(".identity h1,.intro p,.intro .social,.work"),
		];
		for (const node of doc.querySelectorAll<HTMLElement>(".intro > *,.work")) {
			node.style.animation = "none";
		}
		const rect = mark.getBoundingClientRect();
		if (study === "fade") {
			// Animate the homepage mark itself so the final frame needs no swap.
			const rate = slow ? 4 : 1;
			const dx = innerWidth / 2 - rect.left - rect.width / 2;
			const dy = innerHeight / 2 - rect.top - rect.height / 2;
			animations.push(
				mark.animate([{ opacity: 0 }, { opacity: 1 }], {
					duration: 160 * rate,
					easing: "ease-out",
				}),
				mark.animate(
					[{ transform: `translate3d(${dx}px,${dy}px,0) scale(1.8)` }, { transform: "none" }],
					{
						delay: 140 * rate,
						duration: 420 * rate,
						easing: "cubic-bezier(.32,0,.14,1)",
						fill: "backwards",
					},
				),
			);
			nodes.slice(1).forEach((node, index) => {
				const animation = node.animate(
					[
						{ opacity: 0, transform: "translateY(6px)" },
						{ opacity: 1, transform: "none" },
					],
					{
						delay: (400 + index * 30) * rate,
						duration: 200 * rate,
						easing: "ease-out",
						fill: "backwards",
					},
				);
				animations.push(animation);
				if (index === nodes.length - 2) {
					animation.onfinish = stop;
				}
			});
			return;
		}
		const w = innerWidth,
			h = innerHeight,
			dpr = Math.min(devicePixelRatio, 2, 2200 / Math.max(w, h));
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		ctx.scale(dpr, dpr);
		canvas.hidden = false;
		const curtain = study === "curtain",
			macro = study === "relief",
			sun = study === "sunrise";
		const side = Math.max(w, h);
		const size = Math.min(w * 0.46, h * 0.36, 310);
		const duration = (macro ? 1250 : curtain ? 1040 : 960) * (slow ? 4 : 1);
		const start = performance.now();
		function paint(now: number) {
			const t = clamp((now - start) / duration);
			ctx.clearRect(0, 0, w, h);
			const move = ease(t, macro ? 0.12 : 0.29, 0.81);
			const dissolve = 1 - ease(t, 0.39, 0.79);
			const finish = ease(t, 0.73, 0.83);
			const x = mix(w / 2, rect.left + rect.width / 2, move);
			const y = mix(h / 2, rect.top + rect.height / 2, move);
			const z = macro
				? Math.exp(mix(Math.log(side * 2.65), Math.log(rect.width), move))
				: mix(size, rect.width, move);
			const opening = ease(t, 0.24, 0.84);
			for (const half of curtain ? [-1, 1] : [0]) {
				ctx.save();
				if (half) {
					const split = half * (w / 2 + 30) * opening;
					ctx.translate(split, 0);
					ctx.shadowColor = "rgba(65,42,20,.25)";
					ctx.shadowBlur = 28;
					ctx.fillStyle = gold;
					ctx.fillRect(half < 0 ? 0 : w / 2, 0, w / 2, h);
					ctx.shadowColor = "transparent";
					ctx.beginPath();
					ctx.rect(half < 0 ? 0 : w / 2, 0, w / 2, h);
					ctx.clip();
				}
				const slab = side * (macro ? 1 + z / side : 1);
				ctx.globalAlpha = curtain ? 1 : dissolve * (sun ? 0.26 : 1);
				ctx.drawImage(stone(), (w - slab) / 2, (h - slab) / 2, slab, slab);
				const beam = mix(-w * 0.6, 1.5 * w, ease(t, 0, 0.62));
				const light = ctx.createLinearGradient(
					beam - w * 0.35,
					h * 0.25,
					beam + w * 0.35,
					h * 0.75,
				);
				light.addColorStop(0, "rgba(255,255,255,0)");
				light.addColorStop(0.5, "rgba(255,254,245,.56)");
				light.addColorStop(1, "rgba(255,255,255,0)");
				ctx.fillStyle = light;
				ctx.fillRect(0, 0, w, h);
				if (half) {
					emblem(w / 2, h / 2, size, t, 1);
					ctx.fillStyle = gold;
					ctx.fillRect(w / 2 - 1, 0, 2, h);
				}
				ctx.restore();
			}
			if (!curtain) {
				emblem(x, y, z, t, 1 - finish);
			}
			nodes.forEach((node, i) => {
				const onset = (curtain ? 0.26 : 0.64) + i * 0.042;
				const reveal = i === 0 ? (curtain ? 1 : finish) : ease(t, onset, onset + 0.19);
				node.style.opacity = String(reveal);
				if (i > 0) {
					node.style.translate = "0 " + (1 - reveal) * 14 + "px";
				}
			});
			if (t < 1) {
				raf = requestAnimationFrame(paint);
			} else {
				stop();
			}
		}
		paint(start);
	}
	function select(id: string) {
		study = buttons.some((b) => b.dataset.study === id) ? id : "fade";
		for (const b of buttons) {
			b.setAttribute("aria-pressed", String(b.dataset.study === study));
		}
	}
	select(study);
	window.addEventListener("hashchange", () => {
		select(location.hash.slice(1));
		if (!reduced.matches) {
			play();
		}
	});
	buttons.forEach((b) =>
		b.addEventListener("click", () => {
			select(b.dataset.study ?? "");
			history.replaceState(null, "", "#" + study);
			play();
		}),
	);
	speed.addEventListener("click", () => {
		slow = !slow;
		speed.setAttribute("aria-pressed", String(slow));
		play();
	});
	replay.addEventListener("click", play);
	const interrupt = () => {
		if (active) {
			stop();
		}
	};
	function ready() {
		const doc = frame.contentDocument;
		if (!doc?.querySelector(".intro")) {
			return;
		}
		for (const name of ["wheel", "touchstart", "pointerdown", "keydown", "focusin"]) {
			doc.addEventListener(name, interrupt, { passive: true });
		}
		void doc.fonts.ready.then(() => {
			if (reduced.matches) {
				stop();
			} else if (!active) {
				play();
			}
		});
	}
	frame.addEventListener("load", ready);
	if (frame.contentDocument?.readyState === "complete") {
		ready();
	}
	window.addEventListener("resize", stop);
	window.addEventListener("keydown", (e) => {
		if (e.key === "Escape") {
			stop();
		}
	});
	reduced.addEventListener("change", stop);
}
