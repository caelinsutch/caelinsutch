import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

function gitFiles(...args) {
	return execFileSync("git", args, {
		encoding: "utf8",
		maxBuffer: 32 * 1024 * 1024,
	})
		.split("\0")
		.filter(Boolean);
}

const base = process.env.BASE_SHA;
const target = process.env.TARGET_PACKAGE;
const changes =
	base && !/^0+$/.test(base) ? gitFiles("diff", "--name-only", "-z", base, "HEAD") : null;
const jobs = [];
const local = process.env.GITHUB_ACTIONS ? [] : ["--others", "--exclude-standard"];
for (const file of gitFiles("ls-files", "--cached", ...local, "-z", "*/package.json").sort()) {
	const dir = dirname(file);
	if (target && dir !== target) continue;
	const { autoDeploy, scripts } = JSON.parse(readFileSync(file, "utf8"));
	if (!autoDeploy) continue;
	if (!scripts?.build || !scripts["deploy:publish"] || !existsSync(dir + "/wrangler.jsonc"))
		throw Error("Missing build or deploy:publish script or wrangler.jsonc in " + dir);
	const manager = existsSync(dir + "/package-lock.json") ? "npm" : "bun";
	const paths = [
		dir + "/",
		".github/workflows/ox.yml",
		"tools/deploy-matrix.mjs",
		...(autoDeploy.paths ?? []),
	];
	if (manager === "bun") paths.push("bun.lock", "package.json");
	if (
		changes &&
		!changes.some((file) =>
			paths.some((path) => (path.endsWith("/") ? file.startsWith(path) : file === path)),
		)
	)
		continue;
	jobs.push({
		dir,
		manager,
		url: autoDeploy.url ?? "",
		check: scripts["deploy:check"] ? "deploy:check" : "build",
	});
}
if (target && !jobs.length) throw Error("No opted-in package matches " + target);
if (process.argv.includes("--check")) {
	for (const { dir, manager, check } of jobs) {
		const options = { cwd: dir, stdio: "inherit" };
		// Ox has already installed Bun workspaces.
		if (manager === "npm") execFileSync("npm", ["ci"], options);
		execFileSync(manager, ["run", check], options);
	}
} else console.log(JSON.stringify(jobs));
