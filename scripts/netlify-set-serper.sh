#!/usr/bin/env bash
# Set SERPER_API_KEY on the linked Netlify site.
# Usage:
#   SERPER_API_KEY=... ./scripts/netlify-set-serper.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -z "${SERPER_API_KEY:-}" ]]; then
  echo "SERPER_API_KEY is required" >&2
  exit 1
fi

npx netlify-cli env:set SERPER_API_KEY "$SERPER_API_KEY" --context production
npx netlify-cli env:set SERPER_API_KEY "$SERPER_API_KEY" --context deploy-preview
npx netlify-cli env:set SERPER_API_KEY "$SERPER_API_KEY" --context branch-deploy

echo "Serper env set. Redeploy so stylist functions pick it up."
