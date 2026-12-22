// Render only the visible cards. Native buttons still own scrolling, focus and hit testing.
const vertex = `#version 300 es
uniform vec2 viewport;
uniform vec2 size;
uniform float left;
out vec2 local;
void main() {
 vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
 local = (corner - .5) * (size + vec2(32., 64.));
 vec2 center = vec2(left + size.x * .5, viewport.y * .5);
 gl_Position = vec4((center + local) / viewport * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform vec2 viewport;
uniform vec2 size;
uniform float left;
uniform float speed;
uniform float radius;
uniform float opacity;
in vec2 local;
out vec4 color;

void main() {
 // The focal area covers the center photograph, even on narrow screens.
 float x = (left + .5 * size.x + local.x) / viewport.x;
 float focus = min(.32, .48 * size.x / viewport.x);
 float edge = smoothstep(focus, .55, abs(x - .5));
 vec2 p = local;
 p.y -= edge * size.y * .035;
 p /= 1. - .055 * edge;
 p.x += speed * 4. * (1. - pow(abs(p.y / size.y) * 2., 2.));
 vec2 q = abs(p) - size * .5 + radius;
 float distanceToEdge = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius;
 float alpha = 1. - smoothstep(-.75, .75, distanceToEdge);
 if (alpha == 0.) discard;
 vec2 uv = p / size + .5;
 float blur = abs(speed) * (3. + 4. * edge);
 // Mip levels soften both axes at the periphery, even at rest.
 float lod = log2(max(1., float(textureSize(photo, 0).x) / size.x * 5. * edge));
 vec3 rgb = textureLod(photo, uv, lod).rgb;
 if (blur > .15) {
  for (int i = 1; i <= 4; ++i) {
   vec2 delta = vec2(blur * float(i) * .25 / size.x, 0.);
   rgb += textureLod(photo, uv - delta, lod).rgb + textureLod(photo, uv + delta, lod).rgb;
  }
  rgb /= 9.;
 }
 color = vec4(rgb * alpha, alpha) * opacity;
}`;

function renderer(canvas: HTMLCanvasElement, images: Array<HTMLImageElement>) {
	const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
	if (!gl) {
		return;
	}
	const program = gl.createProgram();
	if (!program) {
		return;
	}
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const shader = gl.createShader(type);
		if (!shader) {
			return;
		}
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return;
	}
	gl.useProgram(program);
	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const viewport = uniform("viewport"),
		size = uniform("size"),
		left = uniform("left"),
		speed = uniform("speed"),
		radius = uniform("radius"),
		opacity = uniform("opacity");
	// Upload only decoded, nearby photos. A slow image keeps its native slot.
	const textures = new Map<HTMLImageElement, WebGLTexture>();
	const arrivals = new WeakMap<HTMLImageElement, number>();
	const upload = (image: HTMLImageElement) => {
		const existing = textures.get(image);
		if (existing) {
			return existing;
		}
		if (!image.complete || !image.naturalWidth) {
			if (image.loading === "lazy") {
				image.loading = "eager";
			}
			arrivals.set(image, 0);
			return;
		}
		const texture = gl.createTexture();
		if (!texture) {
			return;
		}
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
		gl.generateMipmap(gl.TEXTURE_2D);
		textures.set(image, texture);
		return texture;
	};
	return {
		draw(bounds: DOMRect, cards: Array<DOMRect>, velocity: number, corner: number, now: number) {
			let fading = false;
			const scale = Math.min(window.devicePixelRatio, 2);
			const width = Math.round(bounds.width * scale),
				height = Math.round(bounds.height * scale);
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
				gl.viewport(0, 0, width, height);
			}
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.uniform2f(viewport, bounds.width, bounds.height);
			gl.uniform2f(
				size,
				cards.find((card) => card.width)?.width ?? 0,
				cards.find((card) => card.width)?.height ?? 0,
			);
			gl.uniform1f(speed, velocity);
			gl.uniform1f(radius, corner);
			cards.forEach((card, index) => {
				const image = images[index];
				if (!card.width) {
					const texture = textures.get(image);
					if (texture) {
						gl.deleteTexture(texture);
						textures.delete(image);
						image.classList.remove("textured");
					}
					return;
				}
				if (card.right < bounds.left - card.width || card.left > bounds.right + card.width) {
					return;
				}
				const texture = upload(image);
				if (!texture) {
					return;
				}
				image.classList.add("textured");
				if (card.right < bounds.left - 16 || card.left > bounds.right + 16) {
					return;
				}
				const start = arrivals.get(image);
				let alpha = 1;
				if (start !== undefined) {
					if (!start) {
						arrivals.set(image, now);
					}
					const progress = Math.min(1, (now - (start || now)) / 220);
					alpha = 1 - (1 - progress) ** 3;
					if (progress < 1) {
						fading = true;
					} else {
						arrivals.delete(image);
					}
				}
				gl.uniform1f(opacity, alpha);
				gl.uniform1f(left, card.left - bounds.left);
				gl.bindTexture(gl.TEXTURE_2D, texture);
				gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			});
			return fading;
		},
		destroy() {
			for (const [image, texture] of textures) {
				image.classList.remove("textured");
				gl.deleteTexture(texture);
			}
			gl.deleteProgram(program);
		},
	};
}

export function photoMotion(rail: HTMLElement, slides: Array<HTMLButtonElement>) {
	const frame = rail.parentElement;
	if (!frame || !slides.length) {
		return () => {};
	}
	const canvas = document.createElement("canvas");
	canvas.setAttribute("aria-hidden", "true");
	const images = [...rail.querySelectorAll("img")];
	const motion = matchMedia("(prefers-reduced-motion: no-preference)");
	const controller = new AbortController();
	const { signal } = controller;
	let gpu: ReturnType<typeof renderer>;
	let tick = 0,
		last = 0,
		previous = 0,
		velocity = 0;
	let visible = false;
	const paint = (now: number) => {
		tick = 0;
		const bounds = frame.getBoundingClientRect();
		const cards = slides.map((slide) => slide.getBoundingClientRect());
		const width = cards.find((card) => card.width)?.width ?? 0;
		const offset = Math.max(
			-1,
			Math.min(1, (bounds.top + bounds.height / 2 - innerHeight / 2) / innerHeight),
		);
		const goal = offset * Math.min(124, width * 0.4);
		const prior = Number.parseFloat(rail.style.translate) || 0;
		const drift = prior + (goal - prior) * (1 - Math.exp(-Math.min(48, now - last) / 170));
		const position = drift - rail.scrollLeft;
		const dt = Math.max(8, now - last);
		// Reordering the rail after a snap is not a change in visual velocity.
		const target =
			dt > 100 || Math.abs(position - previous) > width * 0.8
				? 0
				: Math.max(-1, Math.min(1, (position - previous) / dt / 2));
		velocity += (target - velocity) * (1 - Math.exp(-dt / 55));
		previous = position;
		last = now;
		const change = drift - prior;
		const corner = Number.parseFloat(
			getComputedStyle(slides.find((slide) => slide.isConnected) ?? rail).borderRadius,
		);
		rail.style.translate = drift + "px";
		if (gpu) {
			const shifted = cards.map(
				(card) => new DOMRect(card.x + change, card.y, card.width, card.height),
			);
			if (gpu.draw(bounds, shifted, velocity, corner, now)) {
				schedule();
			}
			frame.classList.add("rendered");
		}
		if (Math.abs(velocity) > 0.005 || Math.abs(goal - drift) > 0.1) {
			schedule();
		}
	};
	function schedule() {
		if (visible && motion.matches && !tick) {
			tick = requestAnimationFrame(paint);
		}
	}
	const reset = () => {
		cancelAnimationFrame(tick);
		tick = 0;
		frame.classList.remove("rendered");
		rail.style.removeProperty("translate");
		gpu?.destroy();
		gpu = undefined;
		canvas.remove();
	};
	const update = () => {
		if (!motion.matches) {
			reset();
			return;
		}
		if (visible && !gpu) {
			gpu = renderer(canvas, images);
			if (gpu) {
				frame.append(canvas);
			}
		}
		schedule();
	};
	const observer = new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			update();
		},
		{ rootMargin: "850px 0px" },
	);
	observer.observe(frame);
	const resize = new ResizeObserver(schedule);
	resize.observe(frame);
	rail.addEventListener("scroll", schedule, { passive: true, signal });
	window.addEventListener("scroll", schedule, { passive: true, signal });
	motion.addEventListener("change", update, { signal });
	canvas.addEventListener(
		"webglcontextlost",
		(event) => {
			event.preventDefault();
			reset();
		},
		{ signal },
	);
	canvas.addEventListener("webglcontextrestored", update, { signal });
	for (const image of images) {
		image.addEventListener("load", schedule, { signal });
	}
	return () => {
		controller.abort();
		observer.disconnect();
		resize.disconnect();
		reset();
	};
}
