# Mac release tools

Use this workspace package from a Mac app directory with Wrangler on PATH.
The caller supplies a mac/build.sh that writes an app to APP_PATH, signs
with IDENTITY when present and supports ad hoc signing otherwise.

- Call package.sh with the app title and --check, --local or --release.
  See [the wrapper](../../apps/short-stack/mac/release.sh). The app name
  determines the DMG name and default notarytool Keychain profile.
- Call publish() with the app title, Wrangler configuration, mode and
  download URL. It runs node --test and a dry run, then invokes the caller's
  mac/release.sh. The current publisher expects one R2 binding, a RELEASE_KEY
  preview variable and a D1 leaderboard with migrations. The deployment
  config with the release key and database ID is temporary.
- Call download(request, bucket, key, filename) in the app worker. Use
  a trusted deployment key and a fixed filename. The handler supports
  GET and HEAD and streams only the selected release.

[Short Stack](../../apps/short-stack/README.md) is the reference app.
