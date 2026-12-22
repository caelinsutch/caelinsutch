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
	const dismiss = dialog?.querySelector("button");
	if (!dialog || !label || !stage || !still || !dismiss) {
		return () => {};
	}
	const motion = matchMedia("(prefers-reduced-motion: no-preference)");
	const previews = [...gallery.querySelectorAll("video")];
	const visible = new Set<HTMLVideoElement>();
	let source: HTMLVideoElement;
	let closing = false;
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
	motion.addEventListener("change", playback);
	document.addEventListener("visibilitychange", playback);

	// Animate the captured frame. The WebGL canvas only needs to render at its final size.
	const morph = (reverse: boolean) => {
		const from = source.getBoundingClientRect();
		const to = stage.getBoundingClientRect();
		const small = box(from.left, from.top, from);
		const large = box((innerWidth - to.width) / 2, (innerHeight - to.height) / 2, to);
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
		dialog.classList.remove("ready");
		if (transition?.playState === "running") {
			transition.reverse();
		} else {
			transition = morph(true);
		}
		transition.onfinish = () => {
			dialog.close();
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
			poster.onload = () => context?.drawImage(poster, 0, 0, still.width, still.height);
			poster.src = video.poster;
		}
		transition = morph(false);
		const frame = document.createElement("iframe");
		frame.title = title;
		frame.allowFullscreen = true;
		frame.src = "/experiments/" + slug;
		frame.onload = () => {
			frame.contentWindow?.addEventListener("keydown", (event) => {
				if (event.key === "Escape" && !frame.contentDocument?.fullscreenElement) {
					close();
				}
			});
			if (!closing) {
				dialog.classList.add("ready");
			}
		};
		stage.append(frame);
	};
	for (const button of gallery.querySelectorAll<HTMLButtonElement>("[data-experiment]")) {
		const video = button.querySelector("video");
		const slug = button.dataset.experiment;
		if (!video || !slug) {
			continue;
		}
		observer.observe(video);
		button.onclick = () => open(video, slug, button.innerText.trim());
	}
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
		observer.disconnect();
		motion.removeEventListener("change", playback);
		document.removeEventListener("visibilitychange", playback);
		transition?.cancel();
		dialog.close();
		stage.querySelector("iframe")?.remove();
	};
}
