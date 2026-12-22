export function createLeaderboard({ minimumMs, maxPlates, allowDownloads = false }) {
	const byPlates = maxPlates !== undefined;
	const select = byPlates
		? "SELECT id,name,plates,RANK() OVER (ORDER BY plates DESC) AS rank FROM scores ORDER BY plates DESC,id LIMIT 100"
		: "SELECT id,name,ms FROM scores ORDER BY ms,id LIMIT 100";
	const insert = byPlates
		? "INSERT INTO scores(submission,name,plates) VALUES(?,?,?) ON CONFLICT(submission) DO NOTHING"
		: "INSERT INTO scores(submission,name,ms) VALUES(?,?,?) ON CONFLICT(submission) DO NOTHING";
	return {
		async fetch(request, env) {
			const url = new URL(request.url);
			if (url.pathname !== "/api/scores") {
				return new Response("Not found", { status: 404 });
			}
			const origin = request.headers.get("Origin");
			// Local files and other opaque origins serialize to "null". Only expose public scores.
			const fromFile = allowDownloads && origin === "null";
			const headers = new Headers({ "Cache-Control": "no-store", Vary: "Origin" });
			if (fromFile) {
				headers.set("Access-Control-Allow-Origin", "null");
				if (request.method === "OPTIONS") {
					headers.set("Access-Control-Allow-Methods", "GET, POST");
					headers.set("Access-Control-Allow-Headers", "Content-Type");
					return new Response(null, { status: 204, headers });
				}
			}
			const reply = (data, status = 200) => Response.json(data, { status, headers });
			const top = env.DB.prepare(select);
			if (request.method === "GET") {
				return reply({ rows: (await top.all()).results });
			}
			if (request.method !== "POST") {
				return reply({}, 405);
			}
			if (origin !== url.origin && !fromFile) {
				return reply({}, 403);
			}
			if (
				request.headers.get("Content-Type") !== "application/json" ||
				Number(request.headers.get("Content-Length") ?? Infinity) > 512
			) {
				return reply({}, 400);
			}
			const { name, ms, plates, submission } = (await request.json().catch(() => null)) ?? {};
			const score = byPlates ? plates : ms;
			if (
				typeof name !== "string" ||
				!/^[A-Z]{3}$/.test(name) ||
				!Number.isSafeInteger(score) ||
				(byPlates ? score < 1 || score > maxPlates : score < minimumMs) ||
				typeof submission !== "string" ||
				!/^[a-f0-9-]{36}$/.test(submission)
			) {
				return reply({}, 400);
			}
			const { success } = await env.SUBMISSIONS.limit({
				key: request.headers.get("CF-Connecting-IP") || "local",
			});
			if (!success) {
				return reply({}, 429);
			}
			const [, saved, leaders] = await env.DB.batch([
				env.DB.prepare(insert).bind(submission, name, score),
				env.DB.prepare("SELECT id FROM scores WHERE submission=?").bind(submission),
				top,
			]);
			return reply({ id: saved.results[0].id, rows: leaders.results });
		},
	};
}
