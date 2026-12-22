# 07 · Curved floating tab bar

Status: done

## Goal

Replace the default tab bar in `(app)` with a floating rounded curved-notch bottom tab bar styled in Roam's palette (Ink bar, Primary yellow floating active circle, Lavender inactive icons) with smooth UI-thread Reanimated motion and haptic feedback on both Android and iOS.

## Decisions

- **Palette (user-chosen):** Floating dark bar in `ink` (`#0B0B1A`, via `styled(Path)` with `text-ink`), floating active circle in `primary` (`#FFC629`, `bg-primary`) with active icon in `ink`, and inactive icons in `lavender` (`#C9B4FF`, via new `lavender: "text-lavender"` entry in `src/components/ui/tones.ts`). Zero hex literals in `.tsx`.
- **Platforms (user-chosen):** Both Android and iOS use the curved tab bar via Expo Router's `<Tabs>` with a custom `tabBar` prop, replacing `NativeTabs` in `src/app/(app)/_layout.tsx`. Tab screen switches keep `animation: "none"` so screens switch instantly without horizontal sliding.
- **Labels (user-chosen):** Icons only (no text labels), matching the reference design. Every tab button exposes `accessibilityRole="tab"`, `accessibilityState={{ selected }}`, and `accessibilityLabel` (`Home`, `Search`, `Trips`, `Profile`).
- **Tabs & icons:** Keep the 4 routes and existing registered `Icon` names in `src/components/ui/icons.ts`:
  - `home` → active `homeFill`, inactive `home`
  - `search` → `search`
  - `trips` → `calendar`
  - `profile` → `person`
- **Geometry & visual design:**
  - Floating container anchored at `position: "absolute"`, horizontal margin `mx-5` (20 px, aligned with screen gutter), `bottom: Math.max(insets.bottom, 12) + 8`.
  - Bar height `64` px (`h-16`), outer corner radius `rounded-xl` (`24` px), `shadow-overlay`, clipped (`overflow-hidden`) around the sliding notch SVG layer.
  - Inner horizontal padding `12` px so edge tabs (`Home`, `Profile`) sit cleanly inside the bar's rounded top corners, leaving a smooth rounded shoulder between the corner and the U-notch (matching the reference image).
  - Floating active circle `size-13` (`52×52` px, `rounded-full`, `bg-primary`, `shadow-raised`), cradled inside a `32` px-radius smooth cubic-Bézier U-notch cut into the top edge of the bar, with its top rising cleanly above the bar edge (`~14` px lift).
- **Motion (per `expo-animation` skill):**
  - Gate & purpose: **state indication + spatial consistency** for the custom floating bar indicator requested by the user; screen content switches stay `animation: "none"`.
  - **UI-thread SVG notch:** Pre-render a single static `3 × barWidth` SVG path with the U-notch centered at `1.5 × barWidth` inside the clipped bar, and drive horizontal motion purely via `transform: [{ translateX }]` on an `Animated.View` (zero per-frame SVG path regeneration or layout passes).
  - **Floating circle:** Drives `transform: [{ translateX }]` from the same `activeX` shared value (accessed with `.get()`/`.set()` for React Compiler safety) using `withTiming(targetX, { duration: 280, easing: motion.easeInOut, reduceMotion: ReduceMotion.System })`.
  - **Icons:** Inactive `lavender` icons stay calm inside the dark bar (`opacity` fades smoothly out when active); the active `ink` icon rises smoothly into the floating `primary` circle (`translateY` + subtle `scale(0.92 → 1)` + `opacity`, `220` ms `motion.easeOut`, `ReduceMotion.System`) so no intermediate tab jumps when jumping across multiple tabs.
  - **Press feedback & haptics:** `hitSlop={8}`, `pressRetentionOffset={16}`, minimum 48×48 touch targets per tab slot, and `Haptics.selectionAsync().catch(() => {})` fired once on press when switching to a different tab.
  - **Reduced motion:** Uses `useReducedMotion()` / `ReduceMotion.System` to skip translations and keep instant state indication.
- **Keyboard & scroll clearance:**
  - Hide the floating tab bar when the soft keyboard opens on Android (`Keyboard.addListener` or `tabBarHideOnKeyboard: true`) so it never rides above the keyboard when typing in `SearchPrompt`.
  - Export `TAB_BAR_CLEARANCE = 104` from `src/components/navigation/curved-tab-bar.tsx` and apply `edges={["top", "bottom"]}` with `bottomOffset={TAB_BAR_CLEARANCE}` on `(app)` screens (`home.tsx`, `search.tsx`, `profile.tsx`, `trips.tsx`) so scrollable content clears the floating bar cleanly.
- **No new dependencies:** Built entirely with installed packages (`expo-router`, `react-native-svg`, `react-native-reanimated`, `expo-haptics`, `react-native-safe-area-context`, `nativewind`).

## Out of scope

- Changing tab routes, tab order, or adding new tabs.
- Swiping horizontally between tab screens.
- Adding tab badges or unread counters.

## Steps

### 1. Add `lavender` tone token

In `src/components/ui/tones.ts`, add `lavender: "text-lavender"` using the existing `--color-lavender` token from `src/global.css`.

### 2. Build `CurvedTabBar` component

Create `src/components/navigation/curved-tab-bar.tsx` accepting Expo Router / React Navigation `BottomTabBarProps`:
- Measure bar width via `onLayout` once; derive tab slot width and exact tab center coordinates cleanly.
- Render the `3 × barWidth` static curved U-notch SVG (`styled(Path)` with `className="text-ink"`) inside the `rounded-xl overflow-hidden` bar container, translating horizontally via `useAnimatedStyle` on `activeX`.
- Render the floating `bg-primary` circular badge (`size-13`, `shadow-raised`) synced to `activeX`, rising cleanly inside the U-notch cutout.
- Render 4 accessible tab pressables (`Home`, `Search`, `Trips`, `Profile`) with calm inactive `lavender` icons and smooth rising `ink` active icons inside the circle, firing `Haptics.selectionAsync()` on tab switch and respecting `useReducedMotion()`.
- Export `TAB_BAR_CLEARANCE` for screen bottom padding.

### 3. Wire `<Tabs>` in `(app)/_layout.tsx` and update screen clearances

- Replace `NativeTabs` in `src/app/(app)/_layout.tsx` with `<Tabs>` from `expo-router`, `screenOptions={{ headerShown: false, animation: "none", tabBarHideOnKeyboard: true }}`, and `tabBar={(props) => <CurvedTabBar {...props} />}` for `home`, `search`, `trips`, and `profile`.
- Update `src/app/(app)/home.tsx`, `src/app/(app)/search.tsx`, `src/app/(app)/profile.tsx`, and `src/app/(app)/trips.tsx` to pass `edges={["top", "bottom"]}` and `bottomOffset={TAB_BAR_CLEARANCE}` to `<Screen>` so scrolled content clears the floating bar cleanly.

### 4. Verify visually and programmatically

- Run `npx tsc --noEmit`, `npx expo lint`, and drift checks (no hex literals outside `src/global.css`, no `unstable-native-tabs`).
- Screenshot all 4 tabs on Android emulator (`Home`, `Search`, `Trips`, `Profile`) plus a scrolled bottom check on `Home` and zoomed inspection of the curved U-notch shoulder at edge tabs (`Home`, `Profile`) and middle tabs (`Search`, `Trips`).
- Verify keyboard opening on `Search` does not leave the floating bar blocking the keyboard.

## Verification

- `npx tsc --noEmit` and `npx expo lint` pass with exit code `0`.
- Drift grep confirms `0` hex literals in `src/**/*.ts(x)` and `0` `unstable-native-tabs` usages.
- On Android emulator:
  - Tab bar floats cleanly above the Android gesture/navigation bar with dark `ink` body, smooth U-notch cutout, yellow `primary` floating circle, `ink` active icon, and `lavender` inactive icons.
  - Switching across all 4 tabs (`Home` → `Search` → `Trips` → `Profile` → `Home`) smoothly slides the notch and yellow circle to every tab center, including clean rounded shoulders on edge tabs (`Home`, `Profile`).
  - Scrolling to the bottom of `Home` and `Search` leaves the last card completely visible above the floating tab bar.
  - Focusing `SearchPrompt` hides the floating tab bar while the keyboard is visible.
- Note any checks that cannot be verified on this Windows host (iOS Simulator, release-build 120fps feel & physical device haptics).

## AGENTS.md updates

- **Design system:** Update the `(app)` layout note to state that `(app)` uses Expo Router `<Tabs>` with the shared `CurvedTabBar` (`src/components/navigation/curved-tab-bar.tsx`) and `TAB_BAR_CLEARANCE` bottom padding via `<Screen>`, replacing the previous `expo-router/native-tabs` note.

## Result

Implemented `CurvedTabBar` (`src/components/navigation/curved-tab-bar.tsx`), added `lavender` to `src/components/ui/tones.ts`, switched `src/app/(app)/_layout.tsx` from `NativeTabs` to Expo Router `<Tabs>` with custom `tabBar`, and added `bottomOffset={TAB_BAR_CLEARANCE}` (`104`) with `edges={["top", "bottom"]}` across `home.tsx`, `search.tsx`, `trips.tsx`, and `profile.tsx`.

Key refinements caught during emulator verification:
- Expo Router SDK 55's `BottomTabBarProps` passes `emitter`, `navigateToTab`, and `insets` (no `navigation` prop); wired `emitter.emit` + `navigateToTab(route.key)` directly.
- Tuned notch geometry to `BAR_HEIGHT = 64`, `INNER_PAD = 20`, `CIRCLE_SIZE = 50` (`CIRCLE_CENTER_Y = 12`, `CIRCLE_TOP = -13`), `CRADLE_R = 31` (`6dp` concentric gap), `SHOULDER_R = 12`, and `rounded-lg` (`16dp`) so edge tabs (`Home`, `Profile`) form smooth flat-crested rounded shoulders with zero corner clipping.
- Follow-up light glassmorphism restyle (user-requested): replaced the solid dark `ink` bar with a translucent 3-stop frosted pearl-white → `lavender-soft` → `lavender-muted` SVG gradient (`0.94 / 0.83 / 0.89` opacity) with a continuous 360° inner white specular bevel (`2dp`) and `ink` (`12%` opacity) frosted hairline contour wrapping all 4 corners and the animated U-notch, paired with `muted` inactive icons and the `primary` floating active circle framed by a crisp `border-2 border-surface` halo.
- Verified visually on Android emulator (`Pixel_9_Pro`) across all 4 tabs (`Home`, `Search`, `Trips`, `Profile`), zoomed edge/middle curves, bottom scroll clearance, and keyboard show/hide on `Search`. `npx tsc --noEmit`, `npx expo lint`, and drift checks all pass.
