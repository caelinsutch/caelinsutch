#!/bin/sh
# The build uses the same public fonts as the gallery. Keep the binaries out of Git.
set -eu
cd "$(dirname "$0")"
while read -r digest file; do
  if [ ! -f "$file" ]; then
    tmp=$(mktemp)
    trap 'rm -f "$tmp"' EXIT
    curl --fail --silent --show-error --retry 3 "https://ui.caelinsutch.com/fonts/${file##*/}" -o "$tmp"
    printf '%s  %s\n' "$digest" "$tmp" | shasum -a 256 -c -
    mv "$tmp" "$file"
  fi
done < fonts.sha256
