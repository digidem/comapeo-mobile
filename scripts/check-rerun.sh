#!/bin/bash
# Fails a re-run if the release branch has changed since the first attempt.
# A re-run releases the original commit, which could replace a newer build fix.
set -euo pipefail

if [ "$GITHUB_RUN_ATTEMPT" -gt 1 ] && [ "$(git ls-remote origin "refs/heads/$GITHUB_BASE_REF" | cut -f1)" != "$GITHUB_SHA" ]; then
  echo "::error::$GITHUB_BASE_REF has changed since this run, so it can't be re-run. Open a build fix PR instead."
  exit 1
fi
