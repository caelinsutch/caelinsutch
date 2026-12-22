import { mountDetailsDock } from "./details-dock";
const edge = (sign: number) => ({
	opacity: 0,
	filter: "blur(5px)",
	transform: `translateY(${sign * 14}px) rotateX(${-sign * 60}deg)`,
});

export function mountWork(work: HTMLElement) {
	const projects = [...work.querySelectorAll<HTMLElement>("article.project")].map((section) => ({
		section,
		label: document.querySelector<HTMLElement>(`.work-labels [data-project="${section.id}"]`),
		details: document.querySelector<HTMLElement>(`#work-details [data-project="${section.id}"]`),
	}));
	const controller = new AbortController();
	const { signal } = controller;
	const canAnimate = typeof work.animate === "function";
	const motion = matchMedia("(prefers-reduced-motion:no-preference)");
	let current = -1;
	let frame = 0;
	let displayed = -1;
	let flip: Animation | undefined;
	const resting = { opacity: 1, filter: "blur(0)", transform: "translateY(0) rotateX(0deg)" };
	// The outgoing label owns the only visible slot until it has finished.
	const reveal = (direction = 0) => {
		flip?.cancel();
		flip = undefined;
		projects[displayed]?.label?.classList.remove("current");
		displayed = current;
		const label = projects[displayed]?.label;
		label?.classList.add("current");
		if (label && direction && canAnimate && motion.matches) {
			flip = label.animate([edge(direction), resting], {
				duration: 280,
				easing: "cubic-bezier(.18,.8,.22,1)",
			});
		}
	};
	const controls = mountDetailsDock(signal, reveal);
	if (!controls) {
		return;
	}
	const { dock, close, measure } = controls;
	const show = (index: number) => {
		if (current === index) {
			return;
		}
		const project = projects[index];
		close();
		if (!project) {
			dock.inert = true;
			current = -1;
			flip?.cancel();
			return;
		}
		const last = projects[displayed]?.label;
		const entering = current === -1;
		current = index;
		if (entering || !last || !canAnimate || !motion.matches || displayed === index) {
			reveal();
		} else if (!flip?.onfinish) {
			// If scrolling interrupts an entrance, exit from its exact position.
			const { opacity, transform, filter } = getComputedStyle(last);
			flip?.cancel();
			const direction = index > displayed ? 1 : -1;
			flip = last.animate([{ opacity, transform, filter }, edge(-direction)], {
				duration: 155,
				easing: "ease-in",
				fill: "forwards",
			});
			flip.onfinish = () => reveal(current > displayed ? 1 : -1);
		}
		projects.forEach(({ label, details }, i) => {
			label?.setAttribute("aria-hidden", String(i !== index));
			if (details) {
				details.hidden = i !== index;
			}
		});
		measure();
		dock.inert = false;
	};
	const track = () => {
		frame = 0;
		const bounds = work.getBoundingClientRect();
		const marker = innerHeight * 0.62;
		if (bounds.top > Math.min(marker, innerHeight * 0.36) || bounds.bottom < marker) {
			show(-1);
			return;
		}
		let index = projects.length - 1;
		while (index > 0 && projects[index].section.getBoundingClientRect().top > marker) {
			index--;
		}
		show(index);
	};
	const schedule = () => {
		if (!frame) {
			frame = requestAnimationFrame(track);
		}
	};
	const resize = new ResizeObserver(() => {
		measure();
		schedule();
	});
	resize.observe(work);
	window.addEventListener("scroll", schedule, { passive: true, signal });
	window.addEventListener("resize", schedule, { signal });
	const clips = [...work.querySelectorAll("video")];
	const videos = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const video = clips.find((clip) => clip === entry.target);
				if (!video) {
					continue;
				}
				if (entry.intersectionRatio < 0.25) {
					video.pause();
				} else if (motion.matches) {
					video.muted = true;
					void video.play().catch(() => {});
				}
			}
		},
		{ threshold: 0.25 },
	);
	for (const video of clips) {
		videos.observe(video);
	}
	track();
	work.classList.add("has-dock");
	return () => {
		work.classList.remove("has-dock");
		cancelAnimationFrame(frame);
		resize.disconnect();
		videos.disconnect();
		flip?.cancel();
		controller.abort();
	};
}
