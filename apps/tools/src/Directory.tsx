import { useEffect, useRef, useState } from "react";
import { Button, SegmentedControl, TextField } from "@caelinsutch/ui";
import { ArrowUpRight } from "@caelinsutch/ui/icons";
import type { Filter } from "./catalog";
import { filters, searchTools } from "./catalog";
import { Print } from "./Print";

export function Directory() {
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<Filter>("all");
	const search = useRef<HTMLInputElement>(null);
	const results = searchTools(query, filter);
	useEffect(() => {
		function shortcut(event: KeyboardEvent) {
			if (
				event.key === "/" &&
				!event.defaultPrevented &&
				!event.ctrlKey &&
				!event.altKey &&
				!event.metaKey &&
				!event.isComposing &&
				document.activeElement === document.body
			) {
				event.preventDefault();
				search.current?.focus();
			}
		}
		document.addEventListener("keydown", shortcut);
		return () => document.removeEventListener("keydown", shortcut);
	}, []);
	return (
		<>
			<div className="toolbar">
				<div className="search" role="search">
					<TextField
						ref={search}
						type="search"
						aria-keyshortcuts="/"
						label="Search tools"
						trailing={!query && <kbd aria-hidden="true">/</kbd>}
						value={query}
						onChange={(event) => setQuery(event.currentTarget.value)}
					/>
				</div>
				<SegmentedControl<Filter>
					options={filters}
					aria-label="Filter by availability"
					value={filter}
					onChange={setFilter}
					size="compact"
				/>
			</div>
			<p role="status">
				{results.length === 0
					? "No matching tools"
					: results.length + " " + (results.length === 1 ? "tool" : "tools")}
			</p>
			<div className="grid">
				{results.map((tool) => {
					const web = "url" in tool;
					const action = web ? "Open app" : "View source";
					return (
						<article key={tool.id}>
							<Print id={tool.id} />
							<h2>{tool.name}</h2>
							<p>{tool.description}</p>
							<div className="actions">
								<Button
									size="compact"
									variant="secondary"
									nativeButton={false}
									render={
										<a
											role="link"
											href={web ? tool.url : "https://github.com/caelinsutch/" + tool.id}
											target="_blank"
											rel="noreferrer"
											aria-label={action + " — " + tool.name}
										/>
									}
									endIcon={<ArrowUpRight ssr size="inline" />}
								>
									{action}
								</Button>
								{"preview" in tool && (
									<a href={tool.preview} target="_blank" rel="noreferrer">
										Open preview <ArrowUpRight ssr size="inline" />
									</a>
								)}
							</div>
						</article>
					);
				})}
			</div>
			{results.length === 0 && (
				<Button
					variant="secondary"
					size="compact"
					onClick={() => {
						setFilter("all");
						setQuery("");
						search.current?.focus();
					}}
				>
					Clear search and filters
				</Button>
			)}
		</>
	);
}
