declare module "virtual:astro:manifest" {
	export const manifest: {
		routes: Array<{ routeData: { route: string }; links: Array<string> }>;
	};
}
