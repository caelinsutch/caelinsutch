import { InspectionTools } from "./InspectionTools";
import { Button } from "./index";
import { ArrowUpRight, Menu, Moon, Search, Sun } from "./streamline";

export function HeaderActions() {
	return (
		<>
			<InspectionTools targetId="preview" idPrefix="" />
			<Button
				variant="secondary"
				size="md"
				iconOnly
				id="search"
				aria-label="Search components and icons"
				aria-keyshortcuts="Meta+k Control+k"
				aria-haspopup="dialog"
				aria-controls="finder"
			>
				<Search ssr size="action" />
			</Button>
			<div id="mobile-actions">
				<Button
					variant="secondary"
					size="md"
					iconOnly
					id="menu"
					aria-label="Browse components"
					aria-haspopup="dialog"
					aria-controls="browse"
				>
					<Menu ssr />
				</Button>
			</div>
		</>
	);
}

export function ThemeActions() {
	return (
		<div id="themes">
			{(["light", "dark"] as const).map((theme) => (
				<Button
					key={theme}
					variant="tertiary"
					size="sm"
					iconOnly
					data-mode={theme}
					aria-label={theme + " theme"}
				>
					{theme === "light" ? <Sun ssr size="action" /> : <Moon ssr size="action" />}
				</Button>
			))}
		</div>
	);
}

export function PreviewLink({ slug }: { slug: string }) {
	return (
		<Button
			size="md"
			variant="tertiary"
			iconOnly
			nativeButton={false}
			render={<a href={"/dev/components/" + slug} target="_blank" rel="noreferrer" />}
			aria-label="Open standalone example"
			title="Open standalone example"
		>
			<ArrowUpRight ssr size="action" />
		</Button>
	);
}
