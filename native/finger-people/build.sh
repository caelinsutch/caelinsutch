#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
root=$PWD
mkdir -p dist
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
app="Finger People.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources" People.iconset
plutil -lint "$root/Info.plist"
cp "$root/Info.plist" "$app/Contents/"
for arch in arm64 x86_64; do
  xcrun swiftc -O -target "$arch-apple-macos13.0" "$root/main.swift" -o "$arch"
done
xcrun lipo -create arm64 x86_64 -output "$app/Contents/MacOS/Finger People"
"./$(uname -m)" --icon
for size in 16 32 128 256 512; do
  sips -Z "$size" icon.png --out "People.iconset/icon_${size}x${size}.png" >/dev/null
  sips -Z "$((size*2))" icon.png --out "People.iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns People.iconset -o "$app/Contents/Resources/People.icns"
codesign --force --sign - --options runtime "$app"
codesign --verify --strict "$app"
"$app/Contents/MacOS/Finger People" --test
ditto -c -k --keepParent "$app" "$root/dist/Finger-People.zip"
ditto "$app" "$root/dist/$app"
