import { optionClass } from "./patterns";
import { ScrollFade } from "./ScrollFade";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { useRef, useState } from "react";
import { ResponsiveDialog } from "./ResponsiveDialog";
import type { ResponsiveDialogProps } from "./ResponsiveDialog";
export interface CommandItem {
	label: string;
	keywords?: string;
	searchOnly?: boolean;
	onSelect: () => void;
}
type Props = Pick<
	ResponsiveDialogProps,
	"id" | "open" | "onOpenChange" | "title" | "finalFocus"
> & {
	items: ReadonlyArray<CommandItem>;
};
export function CommandMenu({ items, ...dialog }: Props) {
	const input = useRef<HTMLInputElement>(null);
	const [query, setQuery] = useState("");
	const term = query.trim().toLowerCase().replaceAll("-", " ");
	const results = items
		.filter((item) => term || !item.searchOnly)
		.filter((item) =>
			(item.label + " " + (item.keywords ?? "")).toLowerCase().replaceAll("-", " ").includes(term),
		)
		.slice(0, 60);
	return (
		<Autocomplete.Root
			inline
			open
			autoHighlight="always"
			keepHighlight
			items={results}
			filter={null}
			value={query}
			onValueChange={setQuery}
			itemToStringValue={(item) => item.label}
		>
			<ResponsiveDialog
				{...dialog}
				className="ui-commands"
				initialFocus={input}
				heading={
					<Autocomplete.Input ref={input} aria-label={dialog.title} placeholder={dialog.title} />
				}
			>
				<Autocomplete.Empty>No results</Autocomplete.Empty>
				<Autocomplete.List render={<ScrollFade fadeSize={24} />}>
					{(item: CommandItem, index: number) => (
						<Autocomplete.Item
							className={(state) => optionClass(state, "command")}
							key={item.label}
							index={index}
							value={item}
							onClick={() => {
								dialog.onOpenChange(false);
								item.onSelect();
							}}
						>
							{item.label}
						</Autocomplete.Item>
					)}
				</Autocomplete.List>
			</ResponsiveDialog>
		</Autocomplete.Root>
	);
}
