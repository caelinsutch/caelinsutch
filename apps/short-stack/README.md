# Short Stack

The game runs inside the Mac app only. The Experiments card loops a gameplay video and downloads the Mac disk image directly. The worker serves the disk image and the arcade leaderboard.

## Preview locally

From the repository root, run `bun run preview:short-stack` on an Apple
silicon Mac with Xcode. Open http://localhost:8788/short-stack/download. Keep the preview running while testing the local leaderboard.
The preview uses an ad hoc signature, local R2 and local D1. It skips Apple
submission and production deployment.

## Publish

From the repository root, run `bun run release:short-stack` when ready to
publish publicly. Update the marketing and build versions in mac/build.sh
for each new release. Use a Mac with the Developer ID Application identity,
the ShortStack notarytool Keychain profile and Wrangler access to the
configured account and zone. Set IDENTITY or PROFILE to select alternatives.

The command tests the worker, builds and signs the app, submits the DMG to
Apple for notarization and staples the ticket. It creates or reuses a private
R2 bucket and D1 database, applies migrations, uploads the DMG under its
SHA-256 digest and compares the downloaded bytes before deploying the worker.
After deployment it verifies the public download. If the final check fails,
the deployment may already be live. Previous R2 objects are retained for
Worker rollbacks. A rollback does not reverse database migrations.

- Direct download `https://caelinsutch.com/short-stack/download`
- Leaderboard `https://caelinsutch.com/short-stack/api/scores`

The release command deploys only the game worker. The portfolio gallery
card ships with the usual web deployment. Run `bun run configure` inside
apps/short-stack after changing the shared worker configuration.

## Main branch releases

The Short Stack job in .github/workflows/ox.yml runs after checks pass on
a push to main that changes apps/short-stack, packages/arcade or
packages/mac-release. Pull requests, other branches and manual workflow
runs cannot trigger it. Release builds use the run number and attempt as
the build version. Each run uses a temporary macOS signing keychain.

Configure the Production environment with these GitHub Actions values.

- Secrets DEVELOPER_ID_P12_BASE64 and DEVELOPER_ID_P12_PASSWORD hold the
  base64-encoded, password-protected Developer ID Application certificate
  with its private key and the corresponding password.
- Secrets APPLE_ID and APPLE_APP_PASSWORD supply the Apple account email
  and app-specific password. Set APPLE_TEAM_ID as a variable.
- Set CLOUDFLARE_ACCOUNT_ID as a variable and CLOUDFLARE_API_TOKEN as a
  secret with access to the Worker, zone routes, D1 and R2.

Set the **repository** Actions variable SHORT_STACK_RELEASES to true
when ready. Leave it unset to keep automatic signing and publishing off.
This switch only controls the Mac release job. The existing web deployment
is independent.

## Sensor test

From apps/short-stack, test without replacing an installed app.

```sh
work=$(mktemp -d)
APP_PATH="$work/Short Stack.app" mac/build.sh
"$work/Short Stack.app/Contents/MacOS/ShortStack" --test
```

The app needs an Apple silicon MacBook with a compatible accelerometer
running macOS 13 or later. Hold the machine still to calibrate before each
round. Space pauses and resumes, C resets level and R reverses roll.
Only a live sensor controls the tray. Loss of motion pauses play.

The board shows the top 100 stacks by plate count. Equal counts share a rank.
Runs with one or more plates can be submitted, including failed runs.
The camera follows the stack from mid-screen. Play continues until a plate falls.
Only the highest supported plate count is sent as the score.
File-origin support lets the bundled WebKit client submit scores. The API
cannot independently verify the hardware or gameplay.
