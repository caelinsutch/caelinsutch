#!/usr/bin/env bash
set -euo pipefail

config="$HOME/.config/orca/caelinsutch-host"
target="${WORKSPACE_SSH_TARGET:-}"
if [[ -z "$target" && -f "$config" ]]; then
  target="$(cat "$config")"
fi
if [[ ! "$target" =~ ^([a-zA-Z0-9_][a-zA-Z0-9_.-]*)@([a-zA-Z0-9][a-zA-Z0-9.-]*)$ ]]; then
  echo "Set WORKSPACE_SSH_TARGET or put user@hostname in $config" >&2
  exit 1
fi
username="${BASH_REMATCH[1]}"
host="${BASH_REMATCH[2]}"

# The primary clone is shared. Only Orca checks out workspace branches.
root="$(ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=10 \
  -p 22 "$target" 'bash -s' < "$(dirname "$0")/prepare-host.sh")"

node - "$host" "$username" "$root" <<'NODE'
const [host, username, projectRoot] = process.argv.slice(2);
if (!projectRoot.startsWith("/") || /[\r\n]/.test(projectRoot)) {
  throw new Error("Expected one absolute remote checkout path");
}
console.log(JSON.stringify({
  schemaVersion: 1,
  connection: {
    type: "ssh",
    projectRoot,
    target: { label: "Mac mini", host, port: 22, username },
  },
}));
NODE
