#!/bin/sh
# Run from Finder or Terminal; keep the server here for live UI editing.
set -eu
cd "$(dirname "$0")/src/frontend"
exec npm exec --yes --package=pnpm@10.33.0 -- pnpm ui:dev
