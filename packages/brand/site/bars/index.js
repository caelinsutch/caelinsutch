const controls = [...document.querySelectorAll("nav button")],
	pad = document.querySelector("#pad"),
	lines = document.querySelectorAll("path");
function select() {
	const mode = ["top", "bottom", "float"].find((m) => location.hash === "#" + m) || "top";
	document.body.className = mode;
	controls.forEach((b) => b.setAttribute("aria-pressed", b.textContent.toLowerCase() === mode));
}
controls.forEach((b) => (b.onclick = () => (location.hash = b.textContent.toLowerCase())));
onhashchange = select;
select();
let ctx,
	osc,
	gain,
	x = 0.45,
	y = 0.5,
	playing = false;
function draw() {
	const hz = 110 * 2 ** (3 * x);
	if (playing) {
		osc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.02);
		gain.gain.setTargetAtTime(0.025 + 0.08 * y, ctx.currentTime, 0.02);
	}
	pad.querySelector("p").textContent = playing
		? Math.round(hz) + " Hz"
		: "Hold and drag to play a note.";
	lines.forEach((line, i) => {
		let d = "";
		for (let a = 0; a <= 1000; a += 2) {
			d +=
				(a ? "L" : "M") +
				a +
				" " +
				(150 + (45 + 80 * y) * Math.sin(a * 0.006 * (2 + 6 * x) + i * 0.8) * (i ? 1 : 0.7));
		}
		line.setAttribute("d", d);
	});
}
function start() {
	if (!ctx) {
		ctx = new AudioContext();
		osc = ctx.createOscillator();
		gain = ctx.createGain();
		gain.gain.value = 0;
		osc.connect(gain).connect(ctx.destination);
		osc.start();
	}
	ctx.resume();
	playing = true;
	draw();
}
function stop() {
	playing = false;
	if (ctx) {
		gain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
	}
	draw();
}
const limit = (n) => Math.max(0, Math.min(1, n));
function move(e) {
	const r = pad.getBoundingClientRect();
	x = limit((e.clientX - r.left) / r.width);
	y = limit(1 - (e.clientY - r.top) / r.height);
	draw();
}
pad.onpointerdown = (e) => {
	if (e.isPrimary) {
		pad.setPointerCapture(e.pointerId);
		move(e);
		start();
	}
};
pad.onpointermove = (e) => {
	if (playing && pad.hasPointerCapture(e.pointerId)) {
		move(e);
	}
};
pad.onlostpointercapture =
	pad.onpointercancel =
	pad.onblur =
	window.onblur =
	window.onpagehide =
		stop;
pad.onkeydown = (e) => {
	if ([" ", "Enter"].includes(e.key)) {
		e.preventDefault();
		if (!e.repeat) {
			start();
		}
	}
	if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
		x = limit(x + (e.key === "ArrowRight" ? 1 : -1) / 36);
		draw();
	}
};
pad.onkeyup = (e) => {
	if ([" ", "Enter"].includes(e.key)) {
		stop();
	}
};
draw();
