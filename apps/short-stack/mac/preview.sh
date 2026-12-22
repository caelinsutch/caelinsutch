#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
SCORES_URL=http://localhost:8788/short-stack/api/scores node publish.js --local
exec wrangler dev --port 8788
