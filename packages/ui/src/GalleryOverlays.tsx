import { saveSidebar, restoreSidebar } from "./sidebar";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { CommandMenu } from "./CommandMenu";
import { ResponsiveDialog } from "./ResponsiveDialog";
import { entries, url } from "./entries";

const pages = entries.map(({ slug, title }) => ({
	label: title,
	keywords: slug,
	onSelect: () => location.assign(url(slug)),
}));
function SearchMenu({ open, close }: { open: boolean; close: () => void }) {
	const [icons, setIcons] = useState<Array<string>>([]);
	useEffect(() => {
		if (!open) {
			return;
		}
		fetch("/icon-names.json")
			.then((res) => res.json())
			.then((names: unknown) => {
				if (Array.isArray(names) && names.every((name) => typeof name === "string")) {
					setIcons(names);
				}
			})
			.catch(() => {
				/* Component links remain available offline. */
			});
	}, [open]);
	return (
		<CommandMenu
			open={open}
			onOpenChange={close}
			id="finder"
			title="Search components and icons"
			items={[
				...pages,
				...icons.map((name) => ({
					label: name,
					searchOnly: true,
					onSelect: () => location.assign("/icons#icon-" + name),
				})),
			]}
		/>
	);
}

function placeNav(host: HTMLDivElement | null) {
	const sidebar = document.getElementById("sidebar");
	if (!host || !sidebar) {
		return;
	}
	const marker = document.createComment("desktop navigation");
	sidebar.before(marker);
	host.append(sidebar);
	const nav = sidebar.querySelector("nav");
	if (nav) {
		restoreSidebar(nav);
	}
	return () => {
		if (nav) {
			saveSidebar(nav);
		}
		marker.replaceWith(sidebar);
		if (nav) {
			restoreSidebar(nav);
		}
	};
}
export function mountOverlays() {
	const host = document.createElement("div");
	document.body.append(host);
	const root = createRoot(host);
	let current = "";
	let session = 0;
	function show(next: string, onDismiss: () => void) {
		if (next === "search" && current !== "search") {
			session++;
		}
		current = next;
		const close = () => {
			onDismiss();
			show("", onDismiss);
		};
		root.render(
			<>
				<SearchMenu key={session} open={current === "search"} close={close} />
				<ResponsiveDialog
					id="browse"
					title="Components"
					open={current === "menu"}
					onOpenChange={close}
				>
					<div id="sheet-nav" ref={placeNav} />
				</ResponsiveDialog>
			</>,
		);
	}
	return show;
}
