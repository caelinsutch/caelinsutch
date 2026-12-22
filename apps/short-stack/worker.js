import { shortStack } from "@caelinsutch/arcade/config";
import { createLeaderboard } from "@caelinsutch/arcade/leaderboard";
import { download } from "@caelinsutch/mac-release/download";

const leaderboard = createLeaderboard(shortStack);
export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		switch (url.pathname) {
			case "/short-stack/download":
				return download(request, env.RELEASES, env.RELEASE_KEY, "Short-Stack.dmg");
			case "/short-stack/api/scores":
				url.pathname = "/api/scores";
				return leaderboard.fetch(new Request(url, request), env);
			default:
				return new Response("Not found", { status: 404 });
		}
	},
};
