import fragment from "./relief.glsl?raw";
export function mountRelief(canvas: HTMLCanvasElement, revealStart?: Element) {
	const mural = Boolean(revealStart);
	const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
	const map = new Image();
	if (!gl) {
		if (!mural) {
			map.alt = "Carved marble relief";
			map.src = "/experiments/relief.png";
			canvas.replaceWith(map);
			map.style.cssText = "display:block;margin:auto;width:100%;height:100%;object-fit:contain";
		}
		return;
	}
	const mount = () => {
		const program = gl.createProgram();
		if (!program) {
			return;
		}
		const attach = (type: number, source: string) => {
			const shader = gl.createShader(type);
			if (!shader) {
				return;
			}
			gl.shaderSource(shader, "#version 300 es\n" + source);
			gl.compileShader(shader);
			if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
				throw new Error(gl.getShaderInfoLog(shader) ?? "Shader compilation failed");
			}
			gl.attachShader(program, shader);
			gl.deleteShader(shader);
		};
		attach(
			gl.VERTEX_SHADER,
			`
			void main() {
				vec2 p = vec2(gl_VertexID == 1, gl_VertexID == 2);
				gl_Position = vec4(4.*p-1., 0., 1.);
			}
		`,
		);
		attach(gl.FRAGMENT_SHADER, fragment);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			throw new Error(gl.getProgramInfoLog(program) ?? "Shader link failed");
		}
		gl.useProgram(program);
		gl.uniform1i(gl.getUniformLocation(program, "mural"), Number(mural));
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
		for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
			gl.texParameteri(
				gl.TEXTURE_2D,
				axis,
				mural && axis === gl.TEXTURE_WRAP_S ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE,
			);
		}
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.generateMipmap(gl.TEXTURE_2D);
		const resolution = gl.getUniformLocation(program, "resolution");
		const pointer = gl.getUniformLocation(program, "pointer");
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		const power = gl.getUniformLocation(program, "power");
		let x = 0.09,
			y = -0.39,
			tx = x,
			ty = y,
			intensity = 0,
			target = 0;
		let frozen = false;
		let frame = 0,
			last = 0;
		const draw = (now: number) => {
			const dt = Math.max(1, Math.min(50, now - last));
			last = now;
			const follow = reduced.matches ? 1 : 1 - Math.exp(-dt / (mural && !cursor ? 155 : 90));
			const fade = reduced.matches ? 1 : 1 - Math.exp(-dt / (target ? 125 : 220));
			x += (tx - x) * follow;
			y += (ty - y) * follow;
			intensity += (target - intensity) * fade;
			gl.uniform2f(pointer, x, y);
			gl.uniform1f(power, intensity);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			canvas.dataset.ready = "";
			const moving = Math.hypot(tx - x, ty - y, target - intensity) > 0.0003;
			frame = moving ? requestAnimationFrame(draw) : 0;
		};
		function schedule() {
			if (frozen || frame) {
				return;
			}
			last = performance.now() - 8;
			frame = requestAnimationFrame(draw);
		}

		let cursor: { x: number; y: number } | undefined;
		// The canvas sticks to the viewport. Measure its preceding flow marker instead.
		const sweep = () => {
			if (!revealStart) {
				return;
			}
			const visible = innerHeight - revealStart.getBoundingClientRect().top;
			const progress = Math.max(0, Math.min(1, visible / canvas.clientHeight));
			if (!progress && !target) {
				return;
			}
			const aspect = canvas.clientWidth / canvas.clientHeight;
			// Match the shader's height-normalized coordinates. The scroll bias
			// disappears at full reveal so the highlight lands under the pointer.
			const remaining = 1 - progress;
			tx = cursor ? cursor.x - remaining * 0.08 : (progress - 0.5) * 0.42 * Math.min(1, aspect);
			ty = cursor ? cursor.y + remaining * 0.05 : 0.32 - 0.4 * progress;
			target = reduced.matches || !progress ? 0 : cursor ? 0.42 : 0.16;
			schedule();
		};
		if (mural) {
			window.addEventListener("scroll", sweep, { passive: true });
			reduced.addEventListener("change", sweep);
		}
		const resize = () => {
			const w = canvas.clientWidth,
				h = canvas.clientHeight;
			const scale = mural
				? Math.min(devicePixelRatio, 1.5, 1920 / w, 1280 / h)
				: Math.min(devicePixelRatio, 2);
			canvas.width = Math.round(w * scale);
			canvas.height = Math.round(h * scale);
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(resolution, canvas.width, canvas.height);
			sweep();
			schedule();
		};
		const observer = new ResizeObserver(resize);
		observer.observe(canvas);
		resize();
		const move = (event: PointerEvent) => {
			if (mural && reduced.matches) {
				return;
			}
			const rect = canvas.getBoundingClientRect();
			if (mural) {
				cursor = {
					x: (event.clientX - rect.left - rect.width / 2) / rect.height,
					y: (event.clientY - rect.top) / rect.height - 0.5,
				};
				sweep();
				return;
			}
			const width = Math.min(0.88 * rect.width, 0.454 * rect.height);
			tx = Math.max(-1.15, Math.min(1.15, (event.clientX - rect.left - rect.width / 2) / width));
			ty = (event.clientY - rect.top - rect.height / 2) / width;
			target = 1;
			schedule();
		};
		const leave = () => {
			if (mural) {
				cursor = undefined;
				sweep();
				return;
			}
			target = 0;
			schedule();
		};
		if (!mural) {
			// Keep the last lit frame on the compositor while the viewer shrinks.
			document.addEventListener(
				"relief-close",
				() => {
					frozen = true;
					cancelAnimationFrame(frame);
					observer.disconnect();
				},
				{ once: true },
			);
			canvas.tabIndex = 0;
			canvas.setAttribute(
				"aria-label",
				"Marble relief. Use arrow keys or move the pointer to light the gilded edges. Press Home to reset.",
			);
			canvas.onkeydown = (event) => {
				switch (event.key) {
					case "ArrowLeft":
						tx = Math.max(-0.5, tx - 0.1);
						break;
					case "ArrowRight":
						tx = Math.min(0.5, tx + 0.1);
						break;
					case "ArrowUp":
						ty = Math.max(-1, ty - 0.1);
						break;
					case "ArrowDown":
						ty = Math.min(1, ty + 0.1);
						break;
					case "Home":
						tx = 0;
						ty = 0;
						break;
					default:
						return;
				}
				event.preventDefault();
				target = 1;
				schedule();
			};
			canvas.onblur = leave;
		}
		canvas.onpointerdown = canvas.onpointermove = move;
		canvas.onpointerleave = canvas.onpointercancel = leave;
		canvas.onpointerup = (event) => {
			if (event.pointerType === "touch") {
				leave();
			}
		};
		window.addEventListener("blur", leave);

		canvas.addEventListener(
			"webglcontextlost",
			(event) => {
				event.preventDefault();
				cancelAnimationFrame(frame);
				observer.disconnect();
				window.removeEventListener("scroll", sweep);
				reduced.removeEventListener("change", sweep);
				window.removeEventListener("blur", leave);
				delete canvas.dataset.ready;
			},
			{ once: true },
		);
	};
	map.onload = mount;
	canvas.addEventListener("webglcontextrestored", mount);
	map.src = mural ? "/sunrise.png" : "/experiments/relief.png";
}
