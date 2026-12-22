import { MutationObserver, QueryClient } from "@tanstack/query-core";

export function createLeaderboardClient(endpoint = "/api/scores", client = new QueryClient()) {
	const queryKey = ["leaderboard", endpoint];

	async function request(options) {
		const response = await fetch(endpoint, options);
		if (!response.ok) {
			throw new Error(`Leaderboard request failed (${response.status})`);
		}
		return response.json();
	}

	const submit = new MutationObserver(client, {
		mutationKey: [...queryKey, "submit"],
		networkMode: "always",
		retry: false,
		mutationFn: (score) =>
			request({
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(score),
			}),
		async onSuccess({ rows }) {
			// A read started before the write must never replace the updated rankings.
			await client.cancelQueries({ queryKey, exact: true });
			client.setQueryData(queryKey, rows);
		},
	});

	return {
		cachedScores() {
			return client.getQueryData(queryKey);
		},
		loadScores() {
			return client.fetchQuery({
				queryKey,
				staleTime: 15_000,
				networkMode: "always",
				retry: false,
				queryFn: async ({ signal }) => (await request({ signal })).rows,
			});
		},
		submitScore(score) {
			return submit.mutate(score);
		},
	};
}
