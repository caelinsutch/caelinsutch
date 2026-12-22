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
