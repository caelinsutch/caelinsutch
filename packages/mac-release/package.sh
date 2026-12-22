#!/bin/bash
set -euo pipefail
title=${1:?Missing app title}
profile=${PROFILE:-"${title// /}"}
shift
mode=${1:---check}
case "$mode" in
  --check|--local|--release) ;;
  *) echo "Usage: mac/release.sh [--check | --local | --release]" >&2; exit 2 ;;
esac
stage=$(mktemp -d)
trap 'rm -r "$stage"' EXIT
export APP_PATH="$stage/game/$title.app"
mkdir -p "$stage/game" dist
if [[ "$mode" == --local ]]; then
  unset IDENTITY
  name="$title - Local"
  echo "Building an ad hoc test image. This build is not notarized."
else
  name="$title"
  unset SCORES_URL
  security find-identity -v -p codesigning |
    sed -nE 's/^[[:space:]]*[0-9]+\) ([[:xdigit:]]{40}) "(Developer ID Application: .*)"$/\1 \2/p' > "$stage/ids"
  if [[ ! -s "$stage/ids" ]]; then
    echo "No valid Developer ID Application identity found in Keychain." >&2
    echo "In Xcode Settings > Accounts, select your team, then Manage Certificates > + > Developer ID Application. Alternatively import your existing certificate with its private key." >&2
    exit 1
  fi
  matches=()
  while read -r fingerprint label; do
    if [[ -z "${IDENTITY:-}" || "$IDENTITY" == "$label" || "$IDENTITY" == "$fingerprint" ]]; then
      matches+=("$fingerprint")
    fi
  done < "$stage/ids"
  if [[ ${#matches[@]} != 1 ]]; then
    echo "Set IDENTITY to one of these certificate fingerprints:" >&2
    cat "$stage/ids" >&2
    exit 1
  fi
  export IDENTITY="${matches[0]}"
  if ! xcrun notarytool history --keychain-profile "$profile" >/dev/null; then
    echo "Could not verify notarization credentials. Set PROFILE to an existing Keychain profile or run the interactive setup:" >&2
    printf 'xcrun notarytool store-credentials %q\n' "$profile" >&2
    exit 1
  fi
  echo "Signing identity found and notarization profile verified."
  if [[ "$mode" == --check ]]; then exit 0; fi
fi
mac/build.sh
ln -s /Applications "$stage/game/Applications"
image="$stage/$name.dmg"
hdiutil create -volname "$title" -srcfolder "$stage/game" -format UDZO "$image"
if [[ "$mode" == --release ]]; then
  codesign --timestamp --sign "$IDENTITY" "$image"
  codesign --verify --strict "$image"
  xcrun notarytool submit "$image" --keychain-profile "$profile" --wait
  xcrun stapler staple "$image"
  xcrun stapler validate "$image"
  spctl -a -t open --context context:primary-signature -vv "$image"
fi
hdiutil verify "$image" >/dev/null
cp "$image" "dist/$name.dmg"
echo "Created $PWD/dist/$name.dmg"
