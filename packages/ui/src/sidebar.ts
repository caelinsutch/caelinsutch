const key = "caelin:sidebar";

export function saveSidebar(nav: HTMLElement) {
	if (!nav.clientHeight) {
		return;
	}
	const closed = Array.from(
		nav.querySelectorAll("details:not([open])"),
		(section) => section.querySelector("summary")?.textContent,
	);
	try {
		sessionStorage.setItem(key, JSON.stringify({ top: nav.scrollTop, closed }));
	} catch {
		// Navigation still works when storage is unavailable.
	}
}

export function restoreSidebar(nav: HTMLElement) {
	const active = nav.querySelector<HTMLElement>("[aria-current]");
	if (!active || !nav.clientHeight) {
		return;
	}
	let top = 0;
	nav.setAttribute("data-restoring", "");
	try {
		const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
		if (
			saved &&
			typeof saved === "object" &&
			"top" in saved &&
			typeof saved.top === "number" &&
			"closed" in saved &&
			Array.isArray(saved.closed)
		) {
			for (const section of nav.querySelectorAll("details")) {
				section.open =
					section.contains(active) ||
					!saved.closed.includes(section.querySelector("summary")?.textContent);
			}
			top = saved.top;
		}
	} catch {
		// A fresh tab can still reveal a deep link.
	}
	nav.scrollTop = top;
	// Preserve the clicked row's position. Reveal deep links and search results only when needed.
	const bottom = active.offsetTop + active.offsetHeight;
	if (bottom <= nav.scrollTop || active.offsetTop >= nav.scrollTop + nav.clientHeight) {
		nav.scrollTop = active.offsetTop - (nav.clientHeight - active.offsetHeight) / 2;
	}
	nav.removeAttribute("data-restoring");
}
