#!/bin/bash
# Run on a disposable macOS runner with a temporary signing keychain.
set -euo pipefail
[[ "${GITHUB_EVENT_NAME:-}" == push && "${GITHUB_REF:-}" == refs/heads/main ]] || exit 1
: "${RUNNER_TEMP:?}" "${DEVELOPER_ID_P12_BASE64:?}" "${DEVELOPER_ID_P12_PASSWORD:?}"
: "${APPLE_ID:?}" "${APPLE_TEAM_ID:?}" "${APPLE_APP_PASSWORD:?}" "${PROFILE:?}"
: "${CLOUDFLARE_API_TOKEN:?}" "${CLOUDFLARE_ACCOUNT_ID:?}"
umask 077
stage=$(mktemp -d "$RUNNER_TEMP/mac-release.XXXXXX")
keychain="$stage/signing.keychain-db"
password=$(openssl rand -hex 32)
cleanup(){
  security delete-keychain "$keychain" || true
  rm -r "$stage"
}
trap cleanup EXIT
security create-keychain -p "$password" "$keychain"
security set-keychain-settings -lut 3600 "$keychain"
security unlock-keychain -p "$password" "$keychain"
security list-keychains -d user -s "$keychain"
security default-keychain -d user -s "$keychain"
printf '%s' "$DEVELOPER_ID_P12_BASE64" | base64 -D > "$stage/identity.p12"
security import "$stage/identity.p12" -k "$keychain" -P "$DEVELOPER_ID_P12_PASSWORD" -T /usr/bin/codesign
security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$password" "$keychain" >/dev/null
xcrun notarytool store-credentials "$PROFILE" --apple-id "$APPLE_ID" --team-id "$APPLE_TEAM_ID" --password "$APPLE_APP_PASSWORD"
unset APPLE_APP_PASSWORD DEVELOPER_ID_P12_PASSWORD DEVELOPER_ID_P12_BASE64
"$@"
