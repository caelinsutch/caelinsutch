#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
app="${APP_PATH:-$HOME/Applications/Short Stack.app}"
bin="$app/Contents/MacOS"
res="$app/Contents/Resources"
mkdir -p "$bin" "$res"
cp game/{index.html,planck.min.js,planck-license.txt} "$res/"
bun build client.js --target browser --format iife --minify --outfile "$res/client.js" --define "globalThis.SHORT_STACK_URL=\"${SCORES_URL:-https://caelinsutch.com/short-stack/api/scores}\""
cat > "$app/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>com.caelinsutch.shortstack</string>
<key>CFBundleExecutable</key><string>ShortStack</string>
<key>CFBundleName</key><string>Short Stack</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>4</string>
<key>CFBundleShortVersionString</key><string>0.2.1</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
  plutil -replace CFBundleVersion -string "$GITHUB_RUN_NUMBER.$GITHUB_RUN_ATTEMPT" "$app/Contents/Info.plist"
fi
clang -target arm64-apple-macos13 -O2 tilt.c -framework IOKit -framework CoreFoundation -o "$bin/tilt"
swiftc -target arm64-apple-macos13 -swift-version 6 -O mac/main.swift -o "$bin/ShortStack"
xattr -cr "$app"
flags=(--force --options runtime --sign "${IDENTITY:--}")
if [[ -n "${IDENTITY:-}" ]]; then flags+=(--timestamp); fi
codesign "${flags[@]}" "$bin/tilt"
codesign "${flags[@]}" "$app"
codesign --verify --deep --strict "$app"
