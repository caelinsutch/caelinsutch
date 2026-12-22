import { ArrowLeft } from "@caelinsutch/ui/icons";

export const NotFound = () => (
	<section className="note missing">
		<p>404</p>
		<h1>Page not found</h1>
		<a className="back" href="/">
			<ArrowLeft ssr size={18} /> Back home
		</a>
	</section>
);
