// Sample the original vector at 4x. Only the lighting changes between frames.
export function mountMarble(mark: HTMLCanvasElement) {
	const ctx = mark.getContext("2d");
	if (!ctx) {
		return;
	}
	const size = mark.width;
	const image = new Image();
	const reduce = matchMedia("(prefers-reduced-motion: reduce)");
	let frame = 0;
	const shadeMask = () => {
		// Keep the black silhouette off the visible canvas until the marble is shaded.
		const mask = document.createElement("canvas");
		mask.width = mask.height = size;
		const source = mask.getContext("2d");
		if (!source) {
			return;
		}
		if (mark.dataset.path) {
			source.scale(size / 48, size / 48);
			const silhouette = new Path2D(mark.dataset.path);
			source.clip(silhouette);
			source.fillRect(0, 0, 48, 48);
		} else {
			source.drawImage(image, 0, 0, size, size);
		}
		const surface = source.getImageData(0, 0, size, size);
		const pixels = surface.data;
		const styles = getComputedStyle(mark);
		function color(name: string) {
			const value = Number.parseInt(styles.getPropertyValue(name).trim().slice(1), 16);
			return [value >> 16, (value >> 8) & 255, value & 255];
		}
		const gold = [
			color("--gilt-shadow"),
			color("--gilt-base"),
			color("--gilt-light"),
			color("--gilt-glint"),
		];
		const stone = color("--marble-face");
		// Distance to the cut edge gives the height and slope of the rounded bevel.
		const relief: Array<{
			index: number;
			nx: number;
			ny: number;
			edge: number;
			grain: number;
			x: number;
			y: number;
		}> = [];
		for (let i = 0; i < size * size; i++) {
			if (!pixels[i * 4 + 3]) {
				continue;
			}
			const x = i % size,
				y = Math.floor(i / size);
			let distance = 6,
				nx = 0,
				ny = 0;
			for (let dy = -6; dy <= 6; dy++) {
				for (let dx = -6; dx <= 6; dx++) {
					if (pixels[(i + dy * size + dx) * 4 + 3] > 127) {
						continue;
					}
					const r = Math.hypot(dx, dy);
					distance = Math.min(distance, r);
					const weight = Math.max(0, 6 - r);
					nx += dx * weight;
					ny += dy * weight;
				}
			}
			const length = Math.hypot(nx, ny) || 1;
			const vein =
				x * 0.09 +
				y * 0.135 +
				Math.sin(x * 0.11 + y * 0.04) +
				0.18 * Math.sin(y * 0.41) +
				0.08 * Math.sin(x * 1.7 + y);
			const grain =
				2 * Math.sin(vein * 2) +
				1 * Math.cos(vein * 6) -
				12 * Math.exp(-Math.abs(Math.sin(vein)) * 12);
			relief.push({
				index: i * 4,
				nx: nx / length,
				ny: ny / length,
				edge: Math.min(1, Math.max(0, 4.1 - distance)),
				grain,
				x,
				y,
			});
		}
		const keyX = -0.32,
			keyY = -0.52;
		let x = keyX,
			y = keyY,
			tx = x,
			ty = y;
		function paint() {
			frame = 0;
			x += (tx - x) * 0.1;
			y += (ty - y) * 0.1;
			for (const p of relief) {
				const light = p.nx * x + p.ny * y;
				const shine = Math.max(0, Math.min(2.999, 1.48 + light * 1.45));
				const level = Math.floor(shine),
					mix = shine - level;
				const shade = p.grain + ((p.x / size - 0.5) * x + (p.y / size - 0.5) * y) * 10;
				for (let c = 0; c < 3; c++) {
					const rim = gold[level][c] * (1 - mix) + gold[level + 1][c] * mix;
					pixels[p.index + c] = rim * p.edge + (stone[c] + shade) * (1 - p.edge);
				}
			}
			ctx?.putImageData(surface, 0, 0);
			mark.classList.add("lit");
			if (Math.abs(tx - x) + Math.abs(ty - y) > 0.003) {
				frame = requestAnimationFrame(paint);
			}
		}
		function follow(event: PointerEvent) {
			if (reduce.matches || event.pointerType !== "mouse") {
				return;
			}
			const rect = mark.getBoundingClientRect();
			if (rect.bottom < 0 || rect.top > innerHeight) {
				return;
			}
			const dx = event.clientX - rect.left - rect.width / 2,
				dy = event.clientY - rect.top - rect.height / 2;
			const length = Math.hypot(dx, dy, 240);
			tx = keyX + (0.22 * dx) / length;
			ty = keyY + (0.22 * dy) / length;
			if (!frame) {
				frame = requestAnimationFrame(paint);
			}
		}
		paint();
		window.addEventListener("pointermove", follow, { signal: controller.signal });
	};
	const controller = new AbortController();
	if (mark.dataset.path) {
		shadeMask();
	} else {
		image.onload = shadeMask;
		image.src = "/favicon.svg";
	}
	return () => {
		controller.abort();
		image.onload = null;
		cancelAnimationFrame(frame);
	};
}
