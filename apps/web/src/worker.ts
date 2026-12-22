import astro from "@astrojs/cloudflare/entrypoints/server";
import { redirectTarget } from "./redirects";

const serve: (...args: Parameters<typeof astro.fetch>) => Promise<Response> = astro.fetch;

// Prerendered pages bypass Astro middleware. Normalize them before asset delivery.
export default {
	async fetch(request, env, context): Promise<Response> {
		const target = redirectTarget(new URL(request.url));
		if (target) {
			return Response.redirect(target, 301);
		}
		return serve(request, env, context);
	},
} satisfies typeof astro;
