import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, copyFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { canvas, duration, grid, renderFrame } from "./gallery.mjs";

const { fps } = grid;
const target = new URL("../../apps/web/public/experiments/", import.meta.url);
const dir = await mkdtemp(join(tmpdir(), "gallery-"));
const video = join(dir, "design-system.mp4");
const poster = join(dir, "design-system.jpg");
const common = ["-v", "error", "-y"];
try {
	const encoder = spawn(
		"ffmpeg",
		[
			...common,
			"-f",
			"rawvideo",
			"-pix_fmt",
			"rgba",
			"-s",
			canvas.width + "x" + canvas.height,
			"-r",
			String(fps),
			"-i",
			"-",
			"-an",
			"-vcodec",
			"libx264",
			"-crf",
			"18",
			"-preset",
			"medium",
			"-pix_fmt",
			"yuv420p",
			"-movflags",
			"+faststart",
			video,
		],
		{ stdio: ["pipe", "ignore", "inherit"] },
	);
	const closed = once(encoder, "close");
	for (let i = 0; i < Math.round(duration * fps); i++) {
		renderFrame(i / fps);
		if (!encoder.stdin.write(Buffer.from(canvas.data()))) {
			await once(encoder.stdin, "drain");
		}
	}
	encoder.stdin.end();
	const [code] = await closed;
	if (code !== 0) {
		throw Error("Video encoding failed");
	}
	execFileSync("ffmpeg", [...common, "-i", video, "-frames:v", "1", "-q:v", "2", poster]);
	await copyFile(video, new URL("design-system.mp4", target));
	await copyFile(poster, new URL("design-system.jpg", target));
} finally {
	await rm(dir, { recursive: true, force: true });
}
