import { build } from "bun";
import { readFile, writeFile } from "node:fs/promises";
import { dustOff } from "@caelinsutch/arcade/config";

const result = await build({
	entrypoints: ["./client.js"],
	target: "browser",
	define: {
		"globalThis.DUST_OFF_SCORES_URL": JSON.stringify(`https://${dustOff.domain}/api/scores`),
	},
	minify: true,
	outdir: "public/generated",
});
if (!result.success) {
	throw new AggregateError(result.logs, "Could not bundle the leaderboard client");
}

const html = await readFile("public/index.html", "utf8");
const bundle = await readFile("public/generated/client.js", "base64");
const standalone = html
	.replace("'/generated/client.js'", `'data:text/javascript;base64,${bundle}'`)
	.replace(
		/<a id="download".*?<\/a>/,
		`<a id="download" href="https://${dustOff.domain}" target="_blank" rel="noreferrer">Play online</a>`,
	);
await writeFile("public/generated/dust-off.html", standalone);
