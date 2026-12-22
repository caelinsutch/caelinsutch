const box = (x: number, y: number, size: DOMRect) => ({
	left: x + "px",
	top: y + "px",
	width: size.width + "px",
	height: size.height + "px",
});
export function mountExperiments(gallery: HTMLElement) {
	const dialog = gallery.querySelector("dialog");
	const stage = dialog?.querySelector<HTMLElement>(".experiment-stage");
	const label = dialog?.querySelector("#experiment-name");
	const still = dialog?.querySelector("canvas");
	const status = dialog?.querySelector(".scene-status");
	const dismiss = dialog?.querySelector("button");
	if (!dialog || !label || !stage || !still || !status || !dismiss) {
		return () => {};
	}
	const motion = matchMedia("(prefers-reduced-motion: no-preference)");
	const previews = [...gallery.querySelectorAll("video")];
	const visible = new Set<HTMLVideoElement>();
	let source: HTMLElement;
	let media: HTMLElement | undefined;
	let closing = false;
	let timeout = 0;
	let transition: Animation | undefined;

	const playback = () => {
		for (const video of visible) {
			if (motion.matches && !dialog.open && !document.hidden) {
				video.muted = true;
				void video.play().catch(() => {});
			} else {
				video.pause();
			}
		}
	};
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const video = previews.find((item) => item === entry.target);
				if (!video) {
					continue;
				}
				if (entry.isIntersecting) {
					visible.add(video);
				} else {
					visible.delete(video);
					video.pause();
				}
			}
			playback();
		},
		{ threshold: 0.1 },
	);
	const posters = new IntersectionObserver(
		(entries) => {
			for (const { target, isIntersecting } of entries) {
				const video = target.closest("video");
				if (isIntersecting && video?.dataset.poster) {
					video.poster = video.dataset.poster;
					posters.unobserve(target);
				}
			}
		},
		{ rootMargin: "950px" },
	);
	for (const preview of document.querySelectorAll("video[data-poster]")) {
		posters.observe(preview);
	}
	motion.addEventListener("change", playback);
	document.addEventListener("visibilitychange", playback);

	// Animate the captured frame. The WebGL canvas only needs to render at its final size.
	const morph = (reverse: boolean) => {
		const from = source.getBoundingClientRect();
		const to = dialog.getBoundingClientRect();
		const small = box(from.left, from.top, from);
		const large = box(to.left, to.top, to);
		return dialog.animate(reverse ? [large, small] : [small, large], {
			duration: motion.matches ? (reverse ? 430 : 610) : 0,
			easing: "cubic-bezier(.22,.75,.12,1)",
		});
	};
	const close = () => {
		if (closing || !dialog.open) {
			return;
		}
		closing = true;
		clearTimeout(timeout);
		status.textContent = "";
		dialog.classList.add("closing");
		dialog.classList.remove("ready");
		if (transition?.playState === "running") {
			transition.reverse();
		} else {
			transition = morph(true);
		}
		transition.onfinish = () => {
			dialog.close();
			const opener = source.closest("button") ?? source.querySelector("button");
			opener?.focus({ preventScroll: true });
			media?.remove();
			media = undefined;
			dialog.classList.remove("media", "closing");
			dialog.style.removeProperty("--ratio");
			stage.querySelector("iframe")?.remove();
			closing = false;
			playback();
		};
	};
	const open = (video: HTMLVideoElement, slug: string, title: string) => {
		source = video;
		label.textContent = title;
		dialog.showModal();
		playback();
		still.width = video.videoWidth || 800;
		still.height = video.videoHeight || 600;
		const context = still.getContext("2d");
		if (video.readyState >= 2) {
			context?.drawImage(video, 0, 0);
		} else {
			const poster = new Image();
			poster.onload = () => {
				if (source === video && dialog.open && !closing) {
					context?.drawImage(poster, 0, 0, still.width, still.height);
				}
			};
			poster.src = video.poster || video.dataset.poster || "";
		}
		transition = morph(false);
		transition.onfinish = () => {
			status.textContent = "Loading…";
			const frame = document.createElement("iframe");
			frame.title = title;
			frame.allowFullscreen = true;
			frame.src = "/experiments/" + slug;
			frame.onload = () => {
				const scene = frame.contentWindow;
				if (!scene || closing) {
					return;
				}
				scene.addEventListener("keydown", (event) => {
					if (event.key === "Escape" && !frame.contentDocument?.fullscreenElement) {
						close();
					}
				});
				const check = () => {
					if (closing || !frame.isConnected) {
						return;
					}
					const doc = frame.contentDocument;
					const fallback = doc?.querySelector("img");
					if (
						doc?.querySelector("canvas[data-ready]") ||
						(!doc?.querySelector("canvas") && fallback?.naturalWidth)
					) {
						clearTimeout(timeout);
						status.textContent = "";
						frame.inert = false;
						dialog.classList.add("ready");
					} else {
						scene.requestAnimationFrame(check);
					}
				};
				scene.requestAnimationFrame(check);
			};
			timeout = window.setTimeout(() => {
				status.textContent = "Unable to start the experiment. Check WebGL support and try again.";
				frame.remove();
			}, 30_000);
			frame.inert = true;
			stage.append(frame);
		};
	};
	for (const button of gallery.querySelectorAll<HTMLButtonElement>("[data-experiment]")) {
		const video = button.querySelector("video");
		const slug = button.dataset.experiment;
		if (!video || !slug) {
			continue;
		}
		observer.observe(video);
		button.onclick = () => open(video, slug, button.getAttribute("aria-label") || slug);
	}
	const zoom = (event: MouseEvent) => {
		const trigger = [
			...document.querySelectorAll<HTMLElement>(".work .zoom, .photographs .slide"),
		].find((item) => event.composedPath().includes(item));
		if (!trigger || dialog.open) {
			return;
		}
		const target = trigger.closest<HTMLElement>("figure") ?? trigger;
		const image = target.querySelector("img");
		const clip = target.querySelector("video");
		const campaign = target.classList.contains("campaign");
		if (!image && !clip) {
			return;
		}
		source = target;
		let ratio = target.clientWidth / target.clientHeight;
		if (clip) {
			const player = document.createElement("video");
			player.muted = true;
			player.loop = true;
			player.playsInline = true;
			player.src = clip.src;
			player.poster = clip.poster;
			player.currentTime = clip.currentTime;
			if (motion.matches) {
				void player.play().catch(() => {});
			}
			media = player;
			ratio = clip.videoWidth / clip.videoHeight || 1.5;
		} else if (campaign) {
			media = document.createElement("figure");
			media.className = "campaign";
			for (const art of target.querySelectorAll(":scope > img, picture")) {
				media.append(art.cloneNode(true));
			}
		} else if (image) {
			const photo = new Image();
			photo.src = image.src;
			photo.alt = image.alt;
			media = photo;
			ratio = image.naturalWidth / image.naturalHeight || ratio;
		}
		if (!media) {
			return;
		}
		dialog.style.setProperty("--ratio", String(ratio));
		dialog.classList.add("media");
		label.textContent = image?.alt || clip?.getAttribute("aria-label") || "Photo";
		dialog.append(media);
		dialog.showModal();
		playback();
		transition = morph(false);
	};
	document.addEventListener("click", zoom);
	dismiss.onclick = close;
	dialog.oncancel = (event) => {
		event.preventDefault();
		close();
	};
	dialog.onclick = (event) => {
		if (event.target === dialog) {
			close();
		}
	};
	return () => {
		document.removeEventListener("click", zoom);
		observer.disconnect();
		posters.disconnect();
		motion.removeEventListener("change", playback);
		document.removeEventListener("visibilitychange", playback);
		clearTimeout(timeout);
		transition?.cancel();
		dialog.close();
		if (source.isConnected) {
			source.focus({ preventScroll: true });
		}
		stage.querySelector("iframe")?.remove();
	};
}
