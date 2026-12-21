import { ArrowUpRight } from "@caelinsutch/ui/icons";
import { Button } from "@caelinsutch/ui";
export function ActionLink({ href, label }: { href: string; label: string }) {
	return (
		<Button
			nativeButton={false}
			render={<a href={href} />}
			size="md"
			endIcon={<ArrowUpRight ssr size={18} />}
		>
			{label}
		</Button>
	);
}
