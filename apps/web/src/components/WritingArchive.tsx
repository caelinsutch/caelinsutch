import { Button, Collapsible } from "@caelinsutch/ui";
import { useRef, useEffect } from "react";
import type { ReactNode } from "react";

export function WritingArchive({ children }: { children: ReactNode }) {
	const panel = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const observer = useRef<ResizeObserver | null>(null);
	useEffect(() => () => observer.current?.disconnect(), []);
	return (
		<Collapsible.Root
			className="archive"
			onOpenChange={(open, details) => {
				observer.current?.disconnect();
				const target = trigger.current;
				const list = panel.current;
				if (!target || !list) {
					return;
				}
				if (open && details.reason === "trigger-press" && details.event.detail === 0) {
					requestAnimationFrame(() => list.querySelector("a")?.focus());
					return;
				}
				if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
					return;
				}
				// Keep the moving trigger reachable without scrolling the page unnecessarily.
				observer.current = new ResizeObserver(() => {
					const { top, bottom } = target.getBoundingClientRect();
					const offset = Math.min(0, top - 64) || Math.max(0, bottom + 64 - innerHeight);
					if (offset) {
						window.scrollBy({ top: offset, behavior: "instant" });
					}
				});
				observer.current.observe(list);
			}}
		>
			<Collapsible.Panel
				ref={panel}
				className="archive-list"
				keepMounted
				onTransitionEnd={(event) => {
					if (event.target === event.currentTarget) {
						observer.current?.disconnect();
					}
				}}
			>
				{children}
			</Collapsible.Panel>
			<Collapsible.Trigger
				ref={trigger}
				render={
					<Button
						variant="tertiary"
						size="md"
						style={{
							background: "transparent",
							color: "var(--text-secondary)",
							fontSize: "var(--text-label-m)",
						}}
					/>
				}
			>
				<span>See more</span>
				<span>See less</span>
			</Collapsible.Trigger>
		</Collapsible.Root>
	);
}
