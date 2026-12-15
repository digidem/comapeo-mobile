# Patches

These patches use [patch-package](https://github.com/ds300/patch-package) to fix dependency bugs that have no released
fix. They are applied by the `postinstall` script.

A patch that edits an **Expo** module's Android sources only takes effect if that module is listed in
`expo.autolinking.buildFromSource` in `package.json`. Expo SDK 56 links most of its Android modules as precompiled
Maven AARs, so otherwise the patch applies cleanly, the build succeeds, and the patched code never reaches the APK.
Confirm with a `Task :<module>:compileDebugKotlin` line in the Gradle log.

## @sentry/react-native

### [Drop the unused `RCTTextView.h` import](./@sentry+react-native+8.15.1.patch)

`RNSentryReplay.mm` `#import`s `React/RCTTextView.h`, a React Native internal header removed in RN 0.88 — but the
file only ever references `RCTTextView` as the string `@"RCTTextView"` (a class-name redaction list for Session
Replay, a feature this app doesn't use), not as a compile-time type. The import is dead code; dropping it is enough
to build against RN 0.88.

This is pinned to `8.15.1` rather than bumped, deliberately: every `@sentry/react-native` release from `8.18.0`
onward consumes `sentry-cocoa` as a prebuilt xcframework by default on iOS, which sidesteps CocoaPods' own
version-conflict detection. `@comapeo/core-react-native`'s `ComapeoCore.podspec` separately depends on the `Sentry`
CocoaPod pinned to exactly `9.18.0` — by its own comment, specifically to match `@sentry/react-native`'s *source-built*
Sentry pod version and avoid two copies of Sentry in the build. `8.15.1` is the last line whose own
`sentry_cocoa_version` is `9.18.0`, i.e. the last version that still lines up with `ComapeoCore`'s assumption. Any
newer `@sentry/react-native` (confirmed through `8.38.0`) builds against a different, xcframework-vendored
sentry-cocoa alongside `ComapeoCore`'s separately-source-built `9.18.0`, and linking both gets you
`redefinition of 'SENTRY_TRACE_HEADER'` — not a version mismatch CocoaPods can catch and refuse, since the
xcframework path doesn't go through its dependency graph at all. Worth reporting to
[digidem/comapeo-core-react-native](https://github.com/digidem/comapeo-core-react-native/issues); the comment in
`ComapeoCore.podspec` describing this pin is now stale for `@sentry/react-native>=8.18.0`.

## expo-file-system

### Cache the SAF content length — fixed upstream, patch removed

`CountingSink.write` used to call `RequestBody.contentLength()` on every 8 KiB segment. For a `content://` URI from
the document picker that resolves to `SAFDocumentFile.length()` — a `ContentResolver` query over binder — so a 294 MB
upload made ~36,000 cross-process round-trips. Our patch resolved the length once instead. Upstream landed an
equivalent fix (lazily-cached `resolvedLength`, now preferring `openFileDescriptor("r").statSize`) by expo-file-system
58.0.18, so as of the SDK 58 upgrade this patch is gone — `patch-package` failed to apply it against the new file
shape, and comparing the two confirmed the behavior is already there.

### [Read uploads in 64 KiB chunks](./expo-file-system+58.0.16+001+buffer-upload-reads.patch)

`sink.writeAll(input.source())` makes okio pull one 8 KiB segment per read from the source file descriptor. Reading
64 KiB at a time cuts read syscalls eightfold on the content-provider fd. Worth ~13% of app-process CPU during an
import; it does not move wall-clock on an emulator that is not CPU-bound, but should on a constrained phone. Still
not present upstream as of expo-file-system 58.0.18; re-ported onto the new file shape for the SDK 58 upgrade.

## react-native-confirmation-code-field

### [Fix mask symbol logic issue](./react-native-confirmation-code-field+9.0.0+001+fix-mask-symbol-logic-issue.patch)

Fixes a bug in the `MaskSymbol` component where the mask (`*`) briefly un-hides when typing quickly. This patch sets the
`visibleFlag` to `false` immediately, preventing the undesired flicker.

See: [Reviewer context](https://github.com/digidem/comapeo-mobile/pull/1225).

## react-native-progress

### [Fix `Bar`/`Circle` style prop types](./react-native-progress+5.0.1.patch)

The bundled `index.d.ts` types `DefaultPropTypes` as extending `ViewProperties`, a `react-native` alias removed as
part of its SDK 58 "Strict TypeScript API" cleanup. With `ViewProperties` unresolvable, `DefaultPropTypes` silently
lost every prop it only had via that extends clause, including `style` — so passing `style` to `<Bar>` or `<Circle>`
became a type error. Type-only patch: aliases the import to `ViewProps`, the current equivalent. No runtime change.

## react-native-reanimated

### [Don't call `setCSSEventHandler` under Jest](./react-native-reanimated+4.7.1.patch)

`initializeReanimatedModule` (new in 4.7, called eagerly at module load) unconditionally calls `setCSSEventHandler`.
Under Jest there's no native module, so it resolves to `JSReanimated`, the JS-only fallback — which doesn't implement
`setCSSEventHandler` and throws `[Reanimated] 'setCSSEventHandler' is not available in JSReanimated`, crashing every
test file that imports reanimated (even via its own official `react-native-reanimated/mock`, which still pulls in
real `./index`). Skips the call when `IS_JEST`, the same guard the library already uses elsewhere for this exact
situation (see `mappers.ts`, `mutables.ts`).

## react-native-vision-camera

### [Fix camera device list startup race](./react-native-vision-camera+4.7.3+001+fix-camera-devices-startup-race.patch)

`CameraDevicesManager` sends its device list to JS only at startup, but builds that list from `cameraProvider` and
`extensionsManager`, which initialise asynchronously and yield an empty list until both are set. When initialisation
loses that race, JS caches the empty list and nothing ever re-emits, so `useCameraDevice()` returns `undefined` — and the
camera screen stays unavailable — until the app is restarted. This patch emits `CameraDevicesChanged` once
initialisation completes, and re-sends the current list when JS subscribes, since events emitted before then are
dropped.

Fixed upstream in v5, which requires the New Architecture. 4.7.3 is the final 4.x release, so there is nothing to
upgrade to.

## react-native-zeroconf

### [Drop the rx2dnssd implementation](./react-native-zeroconf+0.13.8+001+initial.patch)

Removes `DnssdImpl` and its `com.github.andriydruk:rx2dnssd` dependency. We only ever use the `NSD` implementation, and
the unused one pulls in a native library and a JitPack repository we would otherwise have to keep resolvable.

### [Report publish and unpublish failures](./react-native-zeroconf+0.13.8+001+notify-publish-unpublish-errors.patch)

`NsdManager`'s `onRegistrationFailed` and `onUnregistrationFailed` callbacks were empty, so a service that failed to
publish looked identical to one still waiting. These now emit `RNZeroconfServiceRegisterError` /
`RNZeroconfServiceUnregisterError`, surfaced in JS as `publishError` and `unpublishError`. The patch also replaces the
minified `dist/index.js` with readable source so the new listeners can be wired up.

### [Type the new error events](./@types+react-native-zeroconf+0.13.1.patch)

Adds `publishError` and `unpublishError` overloads to the `Zeroconf#on` declarations, matching the patch above.
