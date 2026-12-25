const plainClick = (event: MouseEvent) =>
	!event.defaultPrevented &&
	event.button === 0 &&
	!event.metaKey &&
	!event.ctrlKey &&
	!event.altKey &&
	!event.shiftKey;
export function mountExperiments(gallery: HTMLElement) {
	const dialog = gallery.querySelector("dialog");
	const stage = dialog?.querySelector<HTMLElement>(".experiment-stage");
	const label = dialog?.querySelector("#experiment-name");
	const still = dialog?.querySelector("canvas");
	const status = dialog?.querySelector(".scene-status");
	const projectLink = dialog?.querySelector<HTMLAnchorElement>(".view-project");
	const dismiss = dialog?.querySelector("button");
	if (!dialog || !label || !stage || !still || !status || !dismiss || !still.getContext("2d")) {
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
	let buttonFade: Animation | undefined;
	let handoff: Animation | undefined;
	const fadeCloseButton = (hide: boolean) => {
		const opacity = hide ? getComputedStyle(dismiss).opacity : "0";
		buttonFade?.cancel();
		if (motion.matches) {
			buttonFade = dismiss.animate([{ opacity }, { opacity: hide ? "0" : "1" }], {
				duration: hide ? 110 : 260,
				delay: hide ? 0 : 400,
				easing: hide ? "ease-out" : "ease-in-out",
				fill: hide ? "forwards" : "backwards",
			});
		}
	};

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
	motion.addEventListener("change", playback);
	document.addEventListener("visibilitychange", playback);

	// Keep media and WebGL at their final layout size. Scale uniformly and
	// reveal the crop independently so a change of aspect ratio never stretches the image.
	const morph = (reverse: boolean, relief = false) => {
		if (!reverse) {
			fadeCloseButton(false);
		}
		const thumb = source.getBoundingClientRect();
		const full = dialog.getBoundingClientRect();
		const dx = thumb.left + thumb.width / 2 - full.left - full.width / 2;
		const dy = thumb.top + thumb.height / 2 - full.top - full.height / 2;
		const scale = Math.max(thumb.width / full.width, thumb.height / full.height);
		const radius = Number.parseFloat(getComputedStyle(dialog).borderTopLeftRadius);
		// Sample the inverse scale so the visible edges travel in a straight line,
		// even when a wide thumbnail opens into a tall viewport.
		const steps = 30;
		const previewFrames: Array<Keyframe> = [];
		// Relief fits its carving to the viewport height. The recording is 4:3
		// and normally covers the viewport, so it needs a separate crop during exit.
		const previewHeight = relief ? still.offsetHeight : 0;
		// Match the width cap in relief.glsl on narrow phones.
		const carvingHeight = Math.min(full.height, (full.width * 0.88) / 0.454);
		const duration = motion.matches ? (reverse ? 420 : 540) : 0;
		const easing = relief ? "cubic-bezier(.28,0,.18,1)" : "cubic-bezier(.32,0,.12,1)";
		const frames = Array.from({ length: steps + 1 }, (_, i) => {
			const remaining = reverse ? i / steps : 1 - i / steps;
			const zoom = 1 + (scale - 1) * remaining;
			const cropX = (Math.max(0, full.width * scale - thumb.width) * remaining) / (2 * zoom);
			const cropY = (Math.max(0, full.height * scale - thumb.height) * remaining) / (2 * zoom);
			if (relief) {
				const visibleHeight = Math.min(full.height - 2 * cropY, carvingHeight);
				previewFrames.push({ transform: `scale(${visibleHeight / previewHeight})` });
			}
			return {
				transform: `translate3d(${dx * remaining}px,${dy * remaining}px,0) scale(${zoom})`,
				clipPath: `inset(${cropY}px ${cropX}px round ${radius / zoom}px)`,
			};
		});
		if (relief) {
			handoff = still.animate(previewFrames, { duration, easing, fill: "both" });
		}
		return dialog.animate(frames, {
			duration,
			easing,
			fill: reverse ? "both" : "backwards",
		});
	};
	const close = () => {
		if (closing || !dialog.open) {
			return;
		}
		closing = true;
		fadeCloseButton(true);
		clearTimeout(timeout);
		status.textContent = "";
		dialog.classList.add("closing");
		const relief =
			motion.matches &&
			dialog.classList.contains("ready") &&
			source.closest('[data-experiment="relief"]') !== null;
		if (relief) {
			stage.querySelector("iframe")?.contentDocument?.dispatchEvent(new Event("relief-close"));
			dialog.classList.add("returning-relief");
		}
		dialog.classList.remove("ready");
		if (transition?.playState === "running") {
			transition.effect?.updateTiming({ fill: "both" });
			transition.reverse();
		} else {
			transition = morph(true, relief);
		}
		transition.onfinish = () => {
			projectLink?.hidePopover?.();
			dialog.close();
			document.documentElement.classList.remove("lightbox-open");
			buttonFade?.cancel();
			transition?.cancel();
			transition = undefined;
			source.removeAttribute("data-lightbox-source");
			const opener =
				source.closest<HTMLElement>("a,button") ?? source.querySelector<HTMLElement>(".zoom");
			opener?.focus({ preventScroll: true });
			media?.remove();
			media = undefined;
			handoff?.cancel();
			handoff = undefined;
			dialog.classList.remove("media", "closing", "returning-relief");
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
		document.documentElement.classList.add("lightbox-open");
		source.setAttribute("data-lightbox-source", "");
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
			poster.src = video.poster;
		}
		transition = morph(false);
		transition.onfinish = () => {
			transition = undefined;
			status.textContent = "Loading…";
			const frame = document.createElement("iframe");
			frame.title = title;
			frame.allowFullscreen = true;
			frame.src = "/experiments/" + slug + "/";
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
						doc?.querySelector("[data-ready]") ||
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
				const recording = document.createElement("a");
				recording.href = video.src;
				recording.textContent = "Watch the recording";
				status.replaceChildren("The scene couldn’t start. ", recording);
				frame.remove();
			}, 30_000);
			frame.inert = true;
			stage.append(frame);
		};
	};
	for (const video of previews) {
		observer.observe(video);
	}
	for (const link of document.querySelectorAll(".zoom, .slide, [data-experiment]")) {
		link.setAttribute("aria-haspopup", "dialog");
		link.setAttribute("aria-controls", "lightbox");
	}
	for (const button of gallery.querySelectorAll<HTMLAnchorElement>("[data-experiment]")) {
		const video = button.querySelector("video");
		const slug = button.dataset.experiment;
		if (!video || !slug) {
			continue;
		}
		button.onclick = (event) => {
			if (!plainClick(event)) {
				return;
			}
			event.preventDefault();
			open(video, slug, button.getAttribute("aria-label") || slug);
		};
	}
	const zoom = (event: MouseEvent) => {
		const trigger = [
			...document.querySelectorAll<HTMLElement>(".work .zoom, .photographs .slide"),
		].find((item) => event.composedPath().includes(item));
		if (!trigger || dialog.open || !plainClick(event)) {
			return;
		}
		const target = trigger.closest<HTMLElement>("figure") ?? trigger;
		const image = target.querySelector("img");
		const clip = target.querySelector("video");
		const campaign = target.classList.contains("campaign");
		if (!image && !clip) {
			return;
		}
		event.preventDefault();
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
			photo.src = image.currentSrc || image.src;
			if (
				image.currentSrc &&
				image.currentSrc !== image.src &&
				typeof photo.decode === "function"
			) {
				const original = new Image();
				original.src = image.src;
				void original.decode().then(
					() => {
						if (media === photo) {
							photo.src = original.src;
						}
					},
					() => {
						/* Keep the decoded preview. */
					},
				);
			}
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
		const project = trigger.closest(".project")?.querySelector<HTMLAnchorElement>(".project-link");
		if (project && projectLink) {
			projectLink.href = project.href;
			projectLink.showPopover?.();
		}
		document.documentElement.classList.add("lightbox-open");
		source.setAttribute("data-lightbox-source", "");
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

		motion.removeEventListener("change", playback);
		document.removeEventListener("visibilitychange", playback);
		clearTimeout(timeout);
		transition?.cancel();
		handoff?.cancel();
		projectLink?.hidePopover?.();
		dialog.close();
		document.documentElement.classList.remove("lightbox-open");
		buttonFade?.cancel();
		source?.removeAttribute("data-lightbox-source");
		if (source?.isConnected) {
			source.focus({ preventScroll: true });
		}
		stage.querySelector("iframe")?.remove();
	};
}
