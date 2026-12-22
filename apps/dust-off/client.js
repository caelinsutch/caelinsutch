import { createLeaderboardClient } from "@caelinsutch/arcade/client";

export const leaderboard = createLeaderboardClient(
	location.protocol === "file:" ? globalThis.DUST_OFF_SCORES_URL : "/api/scores",
);
