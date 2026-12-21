import { useEffect, useState } from "react";
import { catalog } from "./catalog";
import { Icon } from "@iconify/react";
import type { IconifyIcon } from "@iconify/react";
import { Button } from "@base-ui/react/button";
import * as stylex from "@stylexjs/stylex";
import { useGalleryControl } from "../gallery-source/component-gallery/gallery-controls";

const sizes = {
	kind: "options",
	id: "size",
	label: "Size",
	initial: 24,
	options: [16, 20, 24].map((value) => ({ value, label: String(value) })),
} as const;

const styles = stylex.create({
	grid: {
		display: "grid",
		width: "100%",
		gridTemplateColumns: "repeat(auto-fill, minmax(min(10rem, 100%), 1fr))",
		gap: "var(--spacing-4)",
	},
	tile: {
		minWidth: 0,
		width: "100%",
		aspectRatio: "1",
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		gap: "var(--spacing-3)",
		padding: 12,
		borderRadius: "var(--radius-16)",
		border: "1px solid var(--border-tertiary)",
		color: "var(--text-primary)",
		cursor: "pointer",
		backgroundColor: {
			default: "transparent",
			":hover": "var(--background-tertiary)",
		},
		outline: {
			default: "none",
			":focus-visible": "2px solid var(--focus-ring)",
		},
		contentVisibility: "auto",
	},
	label: {
		fontSize: "var(--text-label-s)",
		color: "var(--text-secondary)",
		maxWidth: "100%",
		overflowWrap: "anywhere",
		textAlign: "center",
	},
});

function Tile({ name, data, size }: { name: string; data: IconifyIcon; size: number }) {
	const [status, setStatus] = useState("");
	useEffect(() => {
		if (!status) {
			return;
		}
		const timer = setTimeout(() => setStatus(""), 1400);

		return () => clearTimeout(timer);
	}, [status]);

	return (
		<Button
			{...stylex.props(styles.tile)}
			id={"icon-" + name}
			aria-label={"Copy " + name + " SVG"}
			title={"Copy " + name + " SVG"}
			onClick={(event) => {
				try {
					const svg = event.currentTarget.querySelector("svg");
					if (!svg) {
						throw new Error("Missing icon SVG");
					}
					void navigator.clipboard.writeText(svg.outerHTML).then(
						() => setStatus("Copied"),
						() => setStatus("Copy failed"),
					);
				} catch {
					setStatus("Copy failed");
				}
			}}
		>
			<Icon icon={data} width={size} height={size} aria-hidden />
			<code {...stylex.props(styles.label)} aria-live="polite">
				{status || name}
			</code>
		</Button>
	);
}

export default function IconsEntry() {
	const size = useGalleryControl(sizes);

	return (
		<>
			<p className="mb-6 text-secondary">
				<a href="https://www.streamlinehq.com/discover/flex" target="_blank" rel="noreferrer">
					Streamline Flex
				</a>{" "}
				and Core by Streamline
				{" · "}
				{catalog.length.toLocaleString("en")} icons ·{" "}
				<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
					CC BY 4.0
				</a>
			</p>
			<div aria-label="Streamline Flex icons" {...stylex.props(styles.grid)}>
				{catalog.map(({ name, data }) => (
					<Tile key={name} name={name} data={data} size={size} />
				))}
			</div>
		</>
	);
}
