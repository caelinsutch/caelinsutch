import { entries, url } from "./entries";

const slugs = new Set(entries.map(({ slug }) => slug));

export default {
	fetch(request: Request, env: { ASSETS: { fetch(request: Request): Promise<Response> } }) {
		const target = new URL(request.url);
		const path = target.pathname.replace(/\/$/, "");
		if (path === "" || path === "/dev/components" || path === "/colors") {
			const entry = target.searchParams.get("entry");
			if (entry && slugs.has(entry)) {
				target.pathname = url(entry);
				target.searchParams.delete("entry");
			} else if (path !== "") {
				target.pathname = "/";
			} else {
				return env.ASSETS.fetch(request);
			}
			return Response.redirect(target, 301);
		}
		return env.ASSETS.fetch(request);
	},
};
