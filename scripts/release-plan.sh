#!/bin/bash
# Works out what merging HEAD_REF into BASE_REF releases. Fails if it should not be merged.
# HEAD must be the merge commit.
set -euo pipefail

fail() {
  echo "::error::$1"
  exit 1
}

if [[ $HEAD_REF =~ ^rc/v([0-9]+\.[0-9]+)$ ]]; then
  platform=all
elif [[ $HEAD_REF =~ ^build-fix/v([0-9]+\.[0-9]+)/(ios|android|all)/[^/]+$ ]]; then
  platform=${BASH_REMATCH[2]}
else
  fail "\"$HEAD_REF\" can't be merged into a release branch. Use rc/v<version>, or build-fix/v<version>/<ios|android|all>/<description>."
fi
version=${BASH_REMATCH[1]}

[[ $BASE_REF == "release/v${version%.*}.x" ]] || fail "v$version can't be released from \"$BASE_REF\"."

package_version=$(jq -r .version package.json)
[[ $package_version == "1.$version" ]] || fail "\"$HEAD_REF\" is for v$version, but package.json is at $package_version."

# Otherwise a build fix cut from an unmerged RC would release that RC
if [[ $HEAD_REF == build-fix/* ]]; then
  base_version=$(git show HEAD^1:package.json | jq -r .version)
  [[ $base_version == "$package_version" ]] || fail "A build fix can't change the version, but \"$BASE_REF\" is at $base_version."
fi

if [[ $platform != ios ]]; then
  ./scripts/check-android-version.sh "$version"
fi

echo "version=$version" >> "$GITHUB_OUTPUT"
echo "platform=$platform" >> "$GITHUB_OUTPUT"
