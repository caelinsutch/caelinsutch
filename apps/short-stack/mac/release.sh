#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
exec bash ../../packages/mac-release/package.sh "Short Stack" "$@"
