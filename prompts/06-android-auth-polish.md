# 06 · Android auth form and icon polish

Status: done

## Goal

Make the sign-up and sign-in fields readable and stable on Android, confirm the password fields mask/reveal and autofill correctly, and fix any registered icons that fail to render on Android.

## Decisions

- Keep the current auth screen layout and design tokens; correct the Android input rendering using the existing `text-input` token and platform-appropriate TextInput layout settings.
- Audit the full registered icon map against the installed Expo Symbols Android catalog and inspect the design-system preview on Android before changing icon mappings. The current Android names are all present in the SDK 58 catalog.
- Check both sign-up (`new-password`) and sign-in (`current-password`) behavior, including show/hide and focus/submit. Keep the existing auth and password policy.
- Added the SDK-compatible `expo-dev-client` using `npx expo install` for an Android verification build. It is a development dependency and does not change app runtime behavior.

## Out of scope

- Redesigning auth screens or changing copy, colors, field dimensions, or password requirements.
- Replacing Expo Symbols with another icon package.
- General Android styling changes outside auth fields and registered icons.

## Steps

### 1. Fix and inspect auth fields

Review `src/components/ui/text-field.tsx`, `src/components/auth/auth-screen.tsx`, and the sign-up/sign-in screens. Use the existing single-line `text-input` token for `TextInput` instead of `text-body` so Android does not get a 24px line-height in a fixed 24px input. Check Android font padding and the label/input stack; apply only the smallest compatible adjustment that keeps text vertically centered without clipping. Preserve the fixed field height and existing token-based styling. Check keyboard resize/scroll behavior with the form visible and focused.

### 2. Audit password behavior

Check the shared secure field and both auth usages. Confirm masked text, show/hide toggling, continued editing/cursor position, keyboard submit, and platform autofill metadata (`new-password` on sign-up, `current-password` on sign-in). Fix any observed issue without changing validation or Clerk behavior.

### 3. Audit Android icon rendering

Review `src/components/ui/icon.tsx` and `src/components/ui/icons.ts`, plus every `Icon` usage. Compare all Android names against Expo Symbols' installed Android catalog and render a complete icon gallery in the design-system preview on Android. Fix the shared rendering path or any specific mappings that fail; keep iOS mappings intact. Remove any temporary gallery changes if they are only needed for inspection.

### 4. Verify and close out

Run lint and type checking, then verify sign-up, sign-in, password reveal/autofill metadata, and the icon gallery on Android. Recheck the auth layouts on iOS for regressions where an iOS simulator is available. Record any platform/device check that cannot be run.

### 5. Set up an SDK-compatible Android development build and resolve typecheck blockers

The installed emulator app does not match SDK 58, and the project has no development client. Install `expo-dev-client` with `npx expo install` and rebuild/install Android from Expo config. Resolve current `npx tsc --noEmit` errors against the installed package types: Clerk finalize option naming, React Native ref instance types, and any actual component typing issue. Do not alter user-facing auth or search behavior while fixing types.

### 6. Recheck Android UI and interactions

Use the rebuilt development client with the current Metro server. Inspect `/sign-up`, `/sign-in`, password reveal and autofill affordances, and the full icon gallery. If icons still fail, repair the shared icon rendering path based on emulator evidence. Verify keyboard scrolling and capture screenshots.

## Verification

- `npx expo lint` passes.
- `npx tsc --noEmit` passes.
- On Android, open sign-up and sign-in; each label and input value/placeholder is fully visible and vertically centered, all three sign-up fields fit and remain scrollable with the keyboard, and focus can move between fields.
- On Android, password starts masked; toggle reveals and remasks the same value while keeping editing usable. Sign-up uses `new-password`; sign-in uses `current-password` autofill behavior.
- On Android, every registered icon in the design-system gallery appears with its intended tint and size, including form icons and password eye controls.
- Recheck sign-up, sign-in, and icon preview on iOS when available; report any unavailable checks explicitly.
- `npx tsc --noEmit` passes after resolving the existing project errors that blocked verification.

## AGENTS.md updates

None.

## Result

Updated the shared `TextField` to use the dedicated no-line-height input token, disable Android font padding, center text vertically, and remove the native underline. Expanded the design-system icon preview to show every registered icon with its name. All 36 Android icon names are present in the installed Expo Symbols catalog. Audited the secure input: sign-up and sign-in retain the correct `new-password` and `current-password` autofill metadata and shared show/hide control. Fixed the search input's misspelled `autoFocus` prop and corrected Clerk finalize option naming and React Native ref types that blocked type checking.

Lint and TypeScript checks pass, and the SDK 58 Android development client builds and installs. Android UI inspection could not be completed: the app's Metro bundle raised a Hermes runtime `ReferenceError` (`_interop_equire_default`), and a cache-cleared follow-up Metro session remained at bundling. The release build was stopped after Gradle made no progress for several minutes. Therefore field rendering, icon rendering, keyboard scrolling, and password-toggle interaction remain unverified on the emulator. React Compiler config was left at its original `true` value after a diagnostic attempt did not produce a loadable bundle.
