import { ActionLink } from "./ActionLink";
export const NotFound = () => (
	<section className="missing">
		<h1>Page not found</h1>
		<ActionLink href="/" label="Back home" />
	</section>
);
