export async function download(request, bucket, key, filename) {
	if (request.method !== "GET" && request.method !== "HEAD") {
		return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
	}
	const head = request.method === "HEAD";
	const object = head ? await bucket.head(key) : await bucket.get(key);
	if (!object) {
		return new Response("Download unavailable", {
			status: 404,
			headers: { "Cache-Control": "no-store" },
		});
	}
	return new Response(head ? null : object.body, {
		headers: {
			"Content-Type": "application/x-apple-diskimage",
			"Content-Disposition": 'attachment; filename="' + filename + '"',
			"Content-Length": String(object.size),
			"Cache-Control": "no-cache",
			ETag: object.httpEtag,
		},
	});
}
