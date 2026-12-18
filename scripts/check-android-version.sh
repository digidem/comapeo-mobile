#!/bin/bash
# Fails unless version $1 (e.g. 15.0) is newer than every version released on Android.
set -euo pipefail

released=$(git ls-remote --tags origin | sed -nE 's|.*refs/tags/v([0-9]+\.[0-9]+)$|\1|p' | sort -V | tail -1)
if printf '%s\n' "$1" "$released" | sort -V -C; then
  echo "::error::v$1 can't be released on Android, because v$released already has been."
  exit 1
fi
