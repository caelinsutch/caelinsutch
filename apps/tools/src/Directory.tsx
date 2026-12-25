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
			<p role="status" className={results.length ? "sr-only" : undefined}>
				{results.length === 0
					? "No matching tools"
					: results.length + " " + (results.length === 1 ? "tool" : "tools")}
			</p>
			<div className="grid">
				{results.map((tool) => {
					const web = "url" in tool;
					const action = web ? "Open app" : "View source";
					return (
						<article key={tool.id} data-theme="light">
							<a
								className="tool"
								href={web ? tool.url : "https://github.com/caelinsutch/" + tool.id}
								target="_blank"
								rel="noreferrer"
								aria-label={action + " — " + tool.name}
								aria-describedby={tool.id + "-description"}
								title={tool.description}
							>
								<Print id={tool.id} />
								<h2>{tool.name}</h2>
								<span className="corner">
									<ArrowUpRight ssr size="inline" />
								</span>
							</a>
							<p id={tool.id + "-description"} className="sr-only">
								{tool.description}
							</p>
							{"preview" in tool && (
								<a
									className="preview"
									href={tool.preview}
									target="_blank"
									rel="noreferrer"
									aria-label={"Open preview — " + tool.name}
								>
									Preview <ArrowUpRight ssr size="inline" />
								</a>
							)}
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
