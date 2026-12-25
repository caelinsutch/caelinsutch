// Shared checks for JSX, Astro, static HTML and generated CSS content.
export const iconMessage =
	"Use an SVG icon from @caelinsutch/ui/icons. Register new icons in packages/ui/src/streamline.tsx.";
export const iconLibrary =
	/^(?:@iconify(?:-icons|-json)?\/|@heroicons\/|@phosphor-icons\/|@radix-ui\/react-icons|lucide(?:-react)?|react-icons(?:\/|$)|@tabler\/icons)/;
export const artwork = /^(?:illustration|logo)$/;

export function iconGlyph(value: string) {
	return /^(?:[←-⇿➔-➿‹›«»⌃⌄×✕✖✓✔✗✘☰⋮⋯…±−+]|\.{3}|[•·]{3}|&(?:larr|rarr|uarr|darr|times|hellip|plus|minus|check);)$/u.test(
		value.trim(),
	);
}
