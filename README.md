### Hi there 👋

I'm Caelin! Working at the [National Design Studio](https://ndstudio.gov/) and exploring new ideas around AI-Human interaction

Before this, I was the founder of a venture backed startup called [Lookbk](https://www.lookbk.com). We built AI agents that turned fashion creators into personal shopping agents for their fans from 2023-2025. Before that, I dropped out of Berkeley to build, launch, and eventually sell a startup building a vertical software platform for nightlife ([Plots](https://plots.events/)).

In between, I've spent a lot of time designing and building web and mobile applications or managing the teams that do for companies in almost every vertical from [ed-tech](https://tryplayground.com), [food robotics](https://www.ycombinator.com/companies/mezli), [mar-tech](https://withsurface.com/), and [crypto](https://defillama.com/protocol/yeti-finance).

When not working, you'll find me training for my next marathon, DJing, making cocktails, and cooking.

**Links**

- [Newsletter](https://caelinsutch.substack.com/)
- [Medium](https://medium.com/@caelinsutch)
- [Linkedin](https://linkedin.com/in/caelinsutch/)
- [Twitter](https://twitter.com/caelin_sutch)

## Dust Off

`apps/dust-off` serves the game and its same-origin `/api/scores` endpoint. The homepage links
directly to the game's custom domain. The game and the homepage deploy independently.

From the repository root, run `bun install`, then initialize local scores and start the game.

```sh
cd apps/dust-off
bunx wrangler d1 migrations apply DB --local
bun run dev
```

For another timed game, add its own domain, Worker, D1 database, rate limit namespace
and minimum time to `packages/arcade/config.js`. Use `createLeaderboard` with the game's
config and a compatible scores migration. Keep the database minimum in sync with
`minimumMs`. Run `bun run configure` in the game directory to regenerate
`wrangler.jsonc` after changing settings. Commit both files together.

From the root, `bun run deploy:dust-off` publishes the game. The production database
already exists. Leave its binding and migration history intact. Publish the game
before deploying the homepage link with `bun run deploy`.

### Client data

Use TanStack Query for non-live API reads and mutations. Plain JavaScript games use
`@tanstack/query-core` through `@caelinsutch/arcade/client`. Create one leaderboard
client per game and reuse it across dialog opens. Reads stay fresh for 15 seconds.
A successful submission replaces the cached rankings with the server response.
Retries are manual. Keep microphone input, animation and frame timing in the game loop.

Wrangler bundles the browser entry point `client.js` into `public/generated/` on
development and deployment. The generated bundle stays out of Git.

### Sharing Dust Off

Send [the HTML download](https://dustoff.caelinsutch.com/generated/dust-off) or use
**Leaderboard → Download game**. Open the saved file in a desktop browser and allow
microphone access. The game runs locally. Reading and posting scores requires internet
access and uses the same public D1 leaderboard as the hosted game. If the browser
blocks local microphone access, use **Play online** in the leaderboard.

The build generates `apps/dust-off/public/generated/dust-off.html` with the Query
client embedded. Only games with `allowDownloads` enabled accept the literal
`Origin: null` on the public scores API. Other opaque origins can send that header
too. It does not authenticate a file or player. Keep this API credential-free.

## Cloudflare deployments

[Ox](.github/workflows/ox.yml) builds changed, opted-in packages and publishes from the current tip of `main` after checks pass. It uses the existing GitHub **Production** environment for both caelinsutch.com and Paper Browser. The account ID is the environment variable `CLOUDFLARE_ACCOUNT_ID` and the token is the environment secret `CLOUDFLARE_API_TOKEN`. Local Wrangler login credentials stay on your machine.

To redeploy a single package, run Ox manually on main with `directory` set to `paper-browser` or `apps/web`. Leave it empty to deploy all opted-in packages. Branch and pull request builds run without publishing.

To add a Worker, give it a unique name in its own `wrangler.jsonc`, install Wrangler in the package, and add these entries alongside its existing build script. This example uses npm. Standalone npm packages need a local package-lock.json. Bun workspaces use the root frozen lockfile and `bun run` in their scripts.

```json
{
	"autoDeploy": true,
	"scripts": {
		"deploy:publish": "wrangler deploy",
		"deploy:check": "npm run build && npm run deploy:publish -- --dry-run",
		"deploy": "npm run build && npm run deploy:publish"
	}
}
```

CI runs `deploy:check` when present or `build` otherwise, then runs `deploy:publish` with the Production credentials. Only the package defines the actual publish command. For shared dependencies use `"autoDeploy": { "paths": ["packages/ui/"] }`. Paths are relative to the repo root. A trailing slash matches a whole directory. Packages without an opt-in remain manual.

Run `node tools/deploy-matrix.mjs` to list targets. Set `BASE_SHA` to compare a committed revision to HEAD or `TARGET_PACKAGE` to select one directory.
