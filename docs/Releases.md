# Releases

## Table of Contents

- [Releases](#releases)
  - [Table of Contents](#table-of-contents)
  - [Glossary:](#glossary)
  - [Background](#background)
  - [Common release workflows](#common-release-workflows)
    - [Initiating a scheduled release](#initiating-a-scheduled-release)
    - [Initiating a hotfix release](#initiating-a-hotfix-release)
    - [Manually request a RC build](#manually-request-a-rc-build)
    - [Releasing to the stores](#releasing-to-the-stores)
  - [Recipes](#recipes)
    - [I want to make a normal change!](#i-want-to-make-a-normal-change)
    - [I want a release candidate for a new QA process (release from `develop`)](#i-want-a-release-candidate-for-a-new-qa-process-release-from-develop)
    - [I want to add fixes to the release candidate](#i-want-to-add-fixes-to-the-release-candidate)
    - [I want to create a new RC build from an active RC pull request](#i-want-to-create-a-new-rc-build-from-an-active-rc-pull-request)
    - [The RC is ready for release!](#the-rc-is-ready-for-release)
    - [One platform failed to release](#one-platform-failed-to-release)
    - [I want to fix a bug in a released version! (hotfix)](#i-want-to-fix-a-bug-in-a-released-version-hotfix)
    - [I want to release the hotfix!](#i-want-to-release-the-hotfix)
    - [I want to review anthing that was not cherry-picked in the RC branch](#i-want-to-review-anthing-that-was-not-cherry-picked-in-the-rc-branch)

## Glossary:

- `EAS`: abbreviation for `Expo App Services`.

- `RC`: abbreviation for `Release Candidate`.

- `release version`: refers to a truncated variant of a [SemVer](https://semver.org/) version. It has a format of `<minor>.<patch>` e.g. if the `version` field in a `package.json` file is `1.2.0`, then the release version is `2.0`. This is done with the intention of simplifying communication with non-developers about app versions. In practice, we will likely never bump the app to a new major version, so only the minor and patch versions are relevant to communicate.

- `RC branch`: refers to any git branch with a name of the format `rc/**`.

- `build fix`: a pull request that re-releases the same version on a platform that failed to release. Its branch is named `build-fix/v<version>/<platform>/<description>`.

- `release branch`: refers to any git branch with a name of the format `release/**`.

- `scheduled release`: a regular release derived from the `develop` branch that may introduce various bug fixes or features.

- `hotfix release`: a release that is mostly intended to fix issues related to a specific scheduled release.

## Background

The [`develop`](https://github.com/digidem/comapeo-mobile/tree/develop) branch serves as the default branch. The `version` field found in the root [`package.json`](../package.json) will always be one `minor` version ahead of the released version and have the suffix `-pre`. (eg, if the latest released version is `1.2.0`, the `develop` branch version will be `1.3.0-pre`).

Builds that are used for testing and distribution are built on [Expo App Services](https://expo.dev/eas). There are a few different kinds of builds that have different purposes in the app release cycle:

- Release Candidate: an Android `apk` and an iOS ad hoc build that are used for internal testing and QA. They reflect the next public release and should be extensively tested. The iOS build only installs on iPhones registered in EAS.

- Pre-release: an app build - usually in the form of an `apk` - that is used for internal testing. Unlike a release candidate, it typically is not going to be used for a public release. This is most often used for receiving early feedback on features or fixes before they are ready for QA.

- Production: an Android `aab` that is submitted to the Google Play store, and an iOS build that is uploaded to App Store Connect. A production build should have been extensively tested and reflects the changes that exist on the corresponding release branch.

We use manual dispatches from GitHub actions to initiate and coordinate releases (see [Common release workflows](#common-release-workflows) for more details).

## Common release workflows

Releases are conducted via GitHub Actions using manually triggered workflow dispatches. Merging the resulting pull request is what releases the app (see [Releasing to the stores](#releasing-to-the-stores)).

### Initiating a scheduled release

1. Go to the [repo's actions page](https://github.com/digidem/comapeo-mobile/actions).

2. Press the `Start Scheduled Release` button.

   <img width="300" alt="Start scheduled release" src="./images/start-scheduled-release.png" />

3. Press the `Run workflow` dropdown. It should already specify `develop` as the default branch to use, which is what is desired in most cases.

   <img width="500" alt="Start scheduled release dispatch" src="./images/start-scheduled-release-dispatch.png" />

4. Run the workflow. This will create an RC pull request that targets a release branch with the next scheduled version and separately bumps the version on the `develop` branch to prepare for the next scheduled release (whenever that may be). Opening the pull request starts Android and iOS RC builds.

### Initiating a hotfix release

1. Go to the [repo's actions page](https://github.com/digidem/comapeo-mobile/actions).

2. Press the `Start Hotfix Release` button.

   <img width="300" alt="Start scheduled release" src="./images/start-hotfix-release.png" />

3. Press the `Run workflow` dropdown. It should already specify `develop` as the default branch to use, which is what is desired in most cases. It will also require you to specify a version to hotfix. This should be the first component of the relevant release version you want to hotfix. For example, if the release version is `2.0`, you should specify `2`.

   <img width="500" alt="Start hotfix release dispatch" src="./images/start-hotfix-release-dispatch.png" />

4. Run the workflow. This will create an RC pull request that targets the relevant release version branch based on the input you provided in the dispatch. No build starts when this pull request opens, because nothing has been cherry-picked yet. Cherry-pick the fixes, then [request an RC build](#manually-request-a-rc-build).

### Manually request a RC build

We have a workflow that checks if a comment on an RC pull request contains special text that indicates a request for a new RC build to be created on EAS. You can either specify a [repo variable](https://github.com/digidem/comapeo-mobile/settings/variables/actions) called `BUILD_COMMENT_TRIGGER` or use the default special text, `/build-rc`. Each request builds both Android and iOS, or only the platform in the branch name for a [build fix](#one-platform-failed-to-release). To save the cost of a build you don't need, comment `/build-rc ios` or `/build-rc android` to build only that platform. The Release Bot will create another comment on the same PR that provides the URLs of the EAS builds. Note that it will take a few minutes for the RC builds to actually be available.

### Releasing to the stores

Merging a pull request into a release branch releases the app, so approving it is the sign-off for the release. The name of the pull request's branch decides what is released, and the Release Bot comments on the pull request to say what merging it will do:

| Branch                                          | Releases                                |
| ----------------------------------------------- | --------------------------------------- |
| `rc/v<version>`                                 | Android and iOS                         |
| `build-fix/v<version>/<platform>/<description>` | `<platform>`: `ios`, `android` or `all` |

Any other branch fails the `Release plan` check, and nothing is released if it is merged anyway.

- Android: builds an `aab` and submits it to the Play Store production track. Once the Play Store accepts the upload, creates the `v<version>` tag and the GitHub Release with the release notes and the `apk`. The notes are the file written when the release branch was created (`release-notes/closed-prs-v<minor>.md`), followed by every commit added since then, apart from the Release Bot's own commits and merge commits. A hotfix release lists only the commits added since the previous Android release of that minor version. A commit whose title ends in a PR number, e.g. `fix: something (#1234)`, is shown as that PR with the issues it closes; any other commit is shown by its title. Squash-merged commits from `develop` have the PR number, so cherry-pick those, not the commits from your feature branch. The `apk` comes from the same `aab`. If it can't be downloaded, the GitHub Release is created without it and the run fails, so you get GitHub's failed-workflow email; re-run the failed job to attach it.

- iOS: builds for the App Store, uploads the build to App Store Connect, and creates the `v<version>-app-store-<build number>` tag. Then, in App Store Connect, add the release notes ("What's New") and submit the build for review by hand.

The `v<version>` tag is the code released on Android, which is the same build on Google Play and GitHub. An Android release must be newer than every version already released, so a version can't be released twice, or replace a newer one. Releases run one at a time, so a release waits for any other release that is still running, even on another release branch. This also means a hotfix for an older version, e.g. `v14.3` after `v15.0` is out, can't be released.

The `v<version>-app-store-<build number>` tags are the code in each iOS upload. There can be more than one for a version, because Apple can reject an upload. App Store Connect shows which build number was released.

If a release fails, see [One platform failed to release](#one-platform-failed-to-release).

## Recipes

### I want to make a normal change!

Make pull requests against `develop`. Once merged, it will go into the next release as usual.

### I want a release candidate for a new QA process (release from `develop`)

Follow the instructions for [initiating a scheduled release](#initiating-a-scheduled-release).

### I want to add fixes to the release candidate

A release candidate is out and you want to add some changes and make a new RC build for testing.

1. Make any fixes on `develop` as normal.

2. `git checkout rc/v2.0 && git pull`: check out the relevant RC branch and make sure you're up to date. Note that `2.0` is just an example here. You should replace this with the appropriate version.

3. `git checkout -b fix-some-issue`: create a new branch from the RC branch. Ideally, do not prefix the branch the name of the RC branch (e.g. `rc/v2.0/fix-some-issue`), as that will likely trigger workflows that match against the branch name.

4. `git cherry-pick abc1234`: cherry pick commit(s) with fixes from `develop`.

5. `git push`: push changes to remote

6. `gh pr create --base rc/v2.0`: create a pull request against the RC branch. Alternatively can use the GitHub UI to create the pull request.

7. Review the pull request and merge into the RC branch when ready.

### I want to create a new RC build from an active RC pull request

Follow the instructions for [manually requesting a RC build](#manually-request-a-rc-build).

### The RC is ready for release!

1. Make sure the RC pull request is passing checks and has required reviews

2. Merge the RC pull request into the release branch via the GitHub UI. Note that the pull request should use the `Merge` strategy and NOT the `Squash and merge` or `Rebase and merge` options. This is so that the commit history is preserved on the targeted release branch, which makes it easier to refer to for debugging or hotfixes.

   Merging releases the app on both platforms (see [Releasing to the stores](#releasing-to-the-stores)).

### One platform failed to release

Release `vXX.0` was merged, and it was released on one platform but not the other. Builds on EAS cost money, so only rebuild the platform that failed.

**If no code needs to change**, e.g. the Play Store needed a declaration to be filled in, open the most recent `Release` run that failed for that platform and re-run the failed job for that platform (the re-run button next to the job; `Re-run failed jobs` would also re-run the other platform's failures). A build that finished is reused; if the build job itself failed or timed out, the re-run pays for a new one. Don't choose `Re-run all jobs`, which pays for new builds. After merging a build fix, you can no longer re-run on an earlier commit, so you'll need a build fix again, although attaching a missing `apk` to the GitHub Release can be re-run at any time.

**If the build or store configuration needs to change**, make a build fix. This example fixes iOS; use `android` instead of `ios` to fix Android.

1. `git fetch && git checkout -b build-fix/v2.0/ios/some-fix origin/release/v2.x`: create a branch from the release branch. Don't change the version.

2. Make the fix, or cherry-pick it from `develop`.

3. `git push -u origin HEAD && gh pr create --base release/v2.x`: create a pull request against the release branch. Optionally comment `/build-rc` to get an RC build for that platform only.

4. Review and merge the pull request. Only the platform in the branch name is released.

Use build fixes only for changes that don't affect how the app behaves, because the other platform won't get them. Start a [hotfix release](#initiating-a-hotfix-release) for anything else, and for any change to Android after the Play Store has accepted the upload.

If a build fix is merged while a hotfix RC is open, the RC can't be merged until it includes the fix. Press `Update branch` on the RC, then comment `/build-rc` again so that the tested build includes it.

**If the app is rejected in review**, after the upload was accepted:

- Google Play: start a hotfix release. If only Android changed, don't submit the iOS build for review.
- App Store: make an iOS build fix, or a hotfix release if the app itself needs to change. If only the listing needs to change, edit it in App Store Connect; no build is needed.

`release/v14.x` and older don't support build fixes. Merging any pull request into them releases Android only, so comment `/build-rc android` on their pull requests to avoid paying for an iOS build.

### I want to fix a bug in a released version! (hotfix)

Release `v2.0` is out, and there is a fix in develop that was not in the release that we’ve decided cannot wait until the next release. Follow the instructions for [initiating a hotfix release](#initiating-a-hotfix-release). In this example, the release version to use for the input would be `2`.

### I want to release the hotfix!

1. Ensure checks are passing on the hotfix RC pull request and that required reviewers approve.

2. Merge the hotfix pull request into the relevant release branch (`release/v2.x` in this example).

   Merging releases the hotfix on both platforms (see [Releasing to the stores](#releasing-to-the-stores)).

### I want to review anthing that was not cherry-picked in the RC branch

`git cherry -v develop rc/v1.0 | grep '^+'` (replace `1.0` with the relevant version)
