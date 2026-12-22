import {
	WebGLRenderer,
	Scene,
	OrthographicCamera,
	PMREMGenerator,
	DirectionalLight,
	Group,
	MathUtils,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.querySelector("canvas");
if (!canvas) {
	throw new Error("Missing flag pin canvas");
}
const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
const scene = new Scene();
const camera = new OrthographicCamera(-18, 18, 18, -18, 0.1, 150);
camera.position.z = 65;
const environment = new PMREMGenerator(renderer);
const room = new RoomEnvironment();
scene.environment = environment.fromScene(room, 0.035).texture;
room.dispose();
environment.dispose();
scene.environmentIntensity = 0.93;
for (const [x, y, z, power] of [
	[-3, 5, 4, 1.55],
	[4, 1, -3, 2],
	[1, -5, 2, 0.7],
]) {
	const light = new DirectionalLight(0xff_f5_e6, power);
	light.position.set(x, y, z);
	scene.add(light);
}
const pin = new Group();
pin.scale.setScalar(1000);
pin.rotation.set(0.18, -0.36, 0.17);
scene.add(pin);
function draw() {
	renderer.render(scene, camera);
}
function resize() {
	const ratio = innerWidth / innerHeight;
	const width = 18 * Math.max(1, ratio);
	const height = width / ratio;
	camera.left = -width;
	camera.right = width;
	camera.top = height;
	camera.bottom = -height;
	camera.updateProjectionMatrix();
	renderer.setSize(Math.round((480 * width) / 18), Math.round((480 * height) / 18), false);
	draw();
}
window.addEventListener("resize", resize);
resize();
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let spinning = motion.matches;
let previous = 0;
function spin(time: number) {
	if (previous) {
		pin.rotation.y += (Math.min(time - previous, 100) * Math.PI) / 2400;
	}
	previous = time;
	draw();
}
function play(active: boolean) {
	spinning = active;
	previous = 0;
	renderer.setAnimationLoop(active ? spin : null);
}
motion.onchange = () => play(motion.matches);
canvas.tabIndex = 0;
canvas.setAttribute(
	"aria-label",
	"American flag pin. Drag or use arrows to rotate. Press Space to toggle spin.",
);
canvas.onkeydown = (event) => {
	if (event.key === " ") {
		play(!spinning);
	} else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
		play(false);
		pin.rotation.y += event.key === "ArrowLeft" ? -0.2 : 0.2;
		draw();
	} else {
		return;
	}
	event.preventDefault();
};
canvas.onpointerdown = (event) => {
	if (!event.isPrimary) {
		return;
	}
	canvas.setPointerCapture(event.pointerId);
	canvas.focus();
	let x = event.clientX,
		y = event.clientY;
	const resume = spinning;
	play(false);
	let dragged = false;
	canvas.onpointermove = (move) => {
		if (move.pointerId !== event.pointerId) {
			return;
		}
		const dx = move.clientX - x,
			dy = move.clientY - y;
		if (!dragged && Math.hypot(dx, dy) < 4) {
			return;
		}
		dragged = true;
		pin.rotation.y += dx * 0.012;
		pin.rotation.x = MathUtils.clamp(pin.rotation.x + dy * 0.012, -1.5, 1.5);
		x = move.clientX;
		y = move.clientY;
		draw();
	};
	canvas.onlostpointercapture = () => {
		canvas.onpointermove = null;
		play(dragged ? resume : !resume);
	};
};
new GLTFLoader().load(
	"/experiments/flag-pin.glb",
	({ scene: model }) => {
		pin.add(model);
		draw();
		canvas.dataset.ready = "";
		play(spinning);
	},
	undefined,
	() =>
		canvas.replaceWith(
			Object.assign(document.createElement("img"), {
				src: "/experiments/flag-pin.jpg",
				alt: "American Flag Pin",
			}),
		),
);
