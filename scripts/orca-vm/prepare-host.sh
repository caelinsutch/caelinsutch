#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export GIT_TERMINAL_PROMPT=0 GIT_SSH_COMMAND='ssh -o BatchMode=yes -o StrictHostKeyChecking=yes'
root="$HOME/orca/repos/caelinsutch"
if [[ ! -e "$root" ]]; then
  mkdir -p "$(dirname "$root")"
  url=git@github.com:caelinsutch/caelinsutch.git
  if command -v gh >/dev/null && gh auth status --hostname github.com >/dev/null 2>&1; then
    url=https://github.com/caelinsutch/caelinsutch.git
  fi
  git clone --branch main "$url" "$root" >&2
fi
cd "$root"
[[ -d .git ]] || { echo "Expected a primary checkout in $root" >&2; exit 1; }
case "$(git remote get-url origin)" in
  git@github.com:caelinsutch/caelinsutch.git|https://github.com/caelinsutch/caelinsutch.git) ;;
  *) echo "Unexpected origin in $root" >&2; exit 1 ;;
esac
git fetch origin >&2
pwd -P
