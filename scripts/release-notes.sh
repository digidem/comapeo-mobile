#!/bin/bash
# Prints the GitHub Release notes for version $1 (e.g. 15.0), released from HEAD.
set -euo pipefail

minor=${1%.*}
notes_file=release-notes/closed-prs-v$minor.md

# Searched from HEAD^, so a re-run doesn't find the tag this release created
if previous=$(git describe --tags --abbrev=0 --match "v$minor.*" --exclude '*-app-store-*' HEAD^ 2>/dev/null); then
  heading="# Changes since $previous"
else
  previous=$(git merge-base HEAD "origin/$DEFAULT_BRANCH")
  heading="# Changes since the release branch was created"
  if [ -f "$notes_file" ]; then cat "$notes_file"; fi
fi

changes=$(git log --reverse --no-merges --format='%an%x09%s' "$previous..HEAD" | { grep -v '^awana-release-bot' || true; } | cut -f2-)
if [ -z "$changes" ]; then exit; fi

echo
echo "$heading"
while read -r subject; do
  echo
  if ! { [[ $subject =~ \(#([0-9]+)\)$ ]] && gh pr view "${BASH_REMATCH[1]}" --json number,title,closingIssuesReferences --jq '
    "PR #\(.number): \(.title)",
    (.closingIssuesReferences[] | "[closed #\(.number)](\(.url))")
  ' < /dev/null; }; then
    echo "$subject"
  fi
done <<< "$changes"
