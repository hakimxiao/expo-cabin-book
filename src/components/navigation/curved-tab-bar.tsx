import * as Haptics from "expo-haptics";
import type { Tabs } from "expo-router";
import { styled } from "nativewind";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Keyboard, Platform, Pressable, View } from "react-native";
import Animated, {
  Extrapolation,
  ReduceMotion,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { Icon, type IconName } from "@/components/ui";
import { motion } from "@/theme";

type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0];

type TabMeta = {
  label: string;
  icon: IconName;
  activeIcon: IconName;
};

const TAB_META: Record<string, TabMeta> = {
  home: { label: "Home", icon: "home", activeIcon: "homeFill" },
  search: { label: "Search", icon: "search", activeIcon: "search" },
  trips: { label: "Trips", icon: "calendar", activeIcon: "calendar" },
  profile: { label: "Profile", icon: "person", activeIcon: "person" },
};

// Geometry constants (dp):
// Circle r = 25 centered at y = 12 (lifts 13dp above the 64dp bar).
// Concentric U-notch cradle r = 31 (uniform 6dp gap) with 12dp G1 tangent fillets.
// INNER_PAD = 20 keeps edge shoulders clear of the 16dp (rounded-lg) outer corners.
const BAR_HEIGHT = 64;
const CORNER_R = 16;
const INNER_PAD = 20;
const CIRCLE_SIZE = 50;
const CIRCLE_RADIUS = CIRCLE_SIZE / 2;
const CIRCLE_CENTER_Y = 12;
const CIRCLE_TOP = CIRCLE_CENTER_Y - CIRCLE_RADIUS;
const CRADLE_R = 31;
const SHOULDER_R = 12;
const NOTCH_HALF = CRADLE_R + SHOULDER_R;

/** Bottom padding for screens so scrolled content clears the floating tab bar. */
export const TAB_BAR_CLEARANCE = 104;

const StyledStrokePath = styled(Path, {
  className: { target: false, nativeStyleMapping: { color: "stroke" } },
});

function NotchGlassFillBase({
  width,
  height,
  d,
  topColor,
  midColor,
  bottomColor,
}: {
  width: number;
  height: number;
  d: string;
  topColor?: string;
  midColor?: string;
  bottomColor?: string;
}) {
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="roamTabGlass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={topColor} stopOpacity={0.94} />
          <Stop offset="42%" stopColor={midColor} stopOpacity={0.83} />
          <Stop offset="100%" stopColor={bottomColor} stopOpacity={0.89} />
        </LinearGradient>
      </Defs>
      <Path d={d} fill="url(#roamTabGlass)" />
    </Svg>
  );
}

// Maps design-system tokens into SVG LinearGradient stops without hex literals.
const StyledNotchGlassFill = styled(NotchGlassFillBase, {
  className: {
    target: false,
    nativeStyleMapping: {
      color: "topColor",
      backgroundColor: "midColor",
      borderColor: "bottomColor",
    },
  },
});

function buildNotchFillPath(totalWidth: number, centerX: number): string {
  const leftShoulder = centerX - NOTCH_HALF;
  const leftWall = centerX - CRADLE_R;
  const rightWall = centerX + CRADLE_R;
  const rightShoulder = centerX + NOTCH_HALF;

  return [
    `M 0 0`,
    `L ${leftShoulder} 0`,
    `A ${SHOULDER_R} ${SHOULDER_R} 0 0 1 ${leftWall} ${CIRCLE_CENTER_Y}`,
    `A ${CRADLE_R} ${CRADLE_R} 0 0 0 ${rightWall} ${CIRCLE_CENTER_Y}`,
    `A ${SHOULDER_R} ${SHOULDER_R} 0 0 1 ${rightShoulder} 0`,
    `L ${totalWidth} 0`,
    `L ${totalWidth} ${BAR_HEIGHT}`,
    `L 0 ${BAR_HEIGHT}`,
    `Z`,
  ].join(" ");
}

/** Parallel inner offset along the top edge and U-notch contour. */
function buildNotchTopStrokePath(
  totalWidth: number,
  centerX: number,
  inset: number,
): string {
  const leftShoulder = centerX - NOTCH_HALF;
  const rightShoulder = centerX + NOTCH_HALF;
  const rShoulder = SHOULDER_R - inset;
  const rCradle = CRADLE_R + inset;
  const leftWall = centerX - rCradle;
  const rightWall = centerX + rCradle;

  return [
    `M 0 ${inset}`,
    `L ${leftShoulder} ${inset}`,
    `A ${rShoulder} ${rShoulder} 0 0 1 ${leftWall} ${CIRCLE_CENTER_Y}`,
    `A ${rCradle} ${rCradle} 0 0 0 ${rightWall} ${CIRCLE_CENTER_Y}`,
    `A ${rShoulder} ${rShoulder} 0 0 1 ${rightShoulder} ${inset}`,
    `L ${totalWidth} ${inset}`,
  ].join(" ");
}

/** Static left and right rounded end-cap contours (never intersect the notch). */
function buildEndCapsPath(barWidth: number, inset: number): string {
  const r = CORNER_R - inset;
  const topY = inset;
  const bottomY = BAR_HEIGHT - inset;
  const leftX = inset;
  const rightX = barWidth - inset;
  const rightArcStart = barWidth - CORNER_R;

  return [
    `M ${CORNER_R} ${topY}`,
    `A ${r} ${r} 0 0 0 ${leftX} ${CORNER_R}`,
    `L ${leftX} ${BAR_HEIGHT - CORNER_R}`,
    `A ${r} ${r} 0 0 0 ${CORNER_R} ${bottomY}`,
    `M ${rightArcStart} ${topY}`,
    `A ${r} ${r} 0 0 1 ${rightX} ${CORNER_R}`,
    `L ${rightX} ${BAR_HEIGHT - CORNER_R}`,
    `A ${r} ${r} 0 0 1 ${rightArcStart} ${bottomY}`,
  ].join(" ");
}

function TabItem({
  meta,
  focused,
  onPress,
  onLongPress,
}: {
  meta: TabMeta;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.set(
      reduced
        ? focused
          ? 1
          : 0
        : withTiming(focused ? 1 : 0, {
            duration: 220,
            easing: motion.easeOut,
            reduceMotion: ReduceMotion.System,
          }),
    );
  }, [focused, reduced, progress]);

  const inactiveStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0, 0.45], [1, 0], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(p, [0, 1], [0, -8], Extrapolation.CLAMP) },
      ],
    };
  });

  const activeStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0.25, 1], [0, 1], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(p, [0, 1], [14, 0], Extrapolation.CLAMP) },
        { scale: interpolate(p, [0, 1], [0.92, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={meta.label}
      accessibilityState={{ selected: focused }}
      hitSlop={8}
      pressRetentionOffset={16}
      onPress={onPress}
      onLongPress={onLongPress}
      className="h-full flex-1 items-center justify-center"
    >
      <Animated.View style={inactiveStyle} pointerEvents="none">
        <Icon name={meta.icon} size={24} tone="muted" />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: CIRCLE_TOP,
            height: CIRCLE_SIZE,
            width: CIRCLE_SIZE,
            alignItems: "center",
            justifyContent: "center",
          },
          activeStyle,
        ]}
      >
        <Icon name={meta.activeIcon} size={24} tone="ink" />
      </Animated.View>
    </Pressable>
  );
}

export function CurvedTabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: TabBarProps) {
  const reduced = useReducedMotion();
  const [barWidth, setBarWidth] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const hasMeasured = useRef(false);
  const activeX = useSharedValue(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const subShow = Keyboard.addListener(showEvent, () =>
      setKeyboardOpen(true),
    );
    const subHide = Keyboard.addListener(hideEvent, () =>
      setKeyboardOpen(false),
    );
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  const count = state.routes.length;
  const usableWidth = Math.max(barWidth - INNER_PAD * 2, 0);
  const slotWidth = count > 0 ? usableWidth / count : 0;
  const targetX =
    barWidth > 0 ? INNER_PAD + slotWidth * state.index + slotWidth / 2 : 0;

  useEffect(() => {
    if (barWidth <= 0) return;
    if (!hasMeasured.current || reduced) {
      hasMeasured.current = true;
      activeX.set(targetX);
      return;
    }
    activeX.set(
      withTiming(targetX, {
        duration: 280,
        easing: motion.easeInOut,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [targetX, barWidth, reduced, activeX]);

  const svgWidth = barWidth * 3;
  const notchCenter = barWidth * 1.5;

  const notchSlideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: activeX.get() - notchCenter }],
  }));

  const circleSlideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: activeX.get() - CIRCLE_RADIUS }],
  }));

  const bottom = Math.max(insets.bottom, 12) + 8;

  return (
    <View
      pointerEvents={keyboardOpen ? "none" : "box-none"}
      accessibilityElementsHidden={keyboardOpen}
      importantForAccessibility={keyboardOpen ? "no-hide-descendants" : "auto"}
      className="absolute inset-x-5"
      style={{ bottom, opacity: keyboardOpen ? 0 : 1 }}
    >
      <View
        onLayout={(e) => {
          const next = e.nativeEvent.layout.width;
          if (next > 0 && Math.abs(next - barWidth) > 0.1) setBarWidth(next);
        }}
        className="h-16 rounded-lg shadow-overlay"
      >
        {/* Clipped frosted-glass bar fill with pre-rendered 3x-wide SVG notch sliding on GPU */}
        <View
          pointerEvents="none"
          className="absolute inset-0 overflow-hidden rounded-lg"
        >
          {barWidth > 0 && (
            <Animated.View
              style={[{ width: svgWidth, height: BAR_HEIGHT }, notchSlideStyle]}
            >
              <StyledNotchGlassFill
                width={svgWidth}
                height={BAR_HEIGHT}
                d={buildNotchFillPath(svgWidth, notchCenter)}
                className="border-lavender-muted bg-lavender-soft text-surface"
              />
            </Animated.View>
          )}
        </View>

        {/* Sliding top/U-notch/bottom frosted bevel & hairline clipped cleanly between corner caps */}
        {barWidth > 0 && (
          <View
            pointerEvents="none"
            className="absolute inset-y-0 overflow-hidden"
            style={{ left: CORNER_R, width: Math.max(barWidth - CORNER_R * 2, 0) }}
          >
            <View style={{ marginLeft: -CORNER_R }}>
              <Animated.View
                style={[
                  { width: svgWidth, height: BAR_HEIGHT },
                  notchSlideStyle,
                ]}
              >
                <Svg width={svgWidth} height={BAR_HEIGHT}>
                  <StyledStrokePath
                    d={buildNotchTopStrokePath(svgWidth, notchCenter, 1.75)}
                    fill="none"
                    strokeWidth={2}
                    strokeOpacity={0.95}
                    className="text-surface"
                  />
                  <StyledStrokePath
                    d={`M 0 ${BAR_HEIGHT - 1.75} L ${svgWidth} ${BAR_HEIGHT - 1.75}`}
                    fill="none"
                    strokeWidth={2}
                    strokeOpacity={0.85}
                    className="text-surface"
                  />
                  <StyledStrokePath
                    d={buildNotchTopStrokePath(svgWidth, notchCenter, 0.5)}
                    fill="none"
                    strokeWidth={1}
                    strokeOpacity={0.12}
                    className="text-ink"
                  />
                  <StyledStrokePath
                    d={`M 0 ${BAR_HEIGHT - 0.5} L ${svgWidth} ${BAR_HEIGHT - 0.5}`}
                    fill="none"
                    strokeWidth={1}
                    strokeOpacity={0.12}
                    className="text-ink"
                  />
                </Svg>
              </Animated.View>
            </View>
          </View>
        )}

        {/* Static left & right rounded glass corner borders + inner sheen */}
        {barWidth > 0 && (
          <View pointerEvents="none" className="absolute inset-0">
            <Svg width={barWidth} height={BAR_HEIGHT}>
              <StyledStrokePath
                d={buildEndCapsPath(barWidth, 1.75)}
                fill="none"
                strokeWidth={2}
                strokeOpacity={0.85}
                className="text-surface"
              />
              <StyledStrokePath
                d={buildEndCapsPath(barWidth, 0.5)}
                fill="none"
                strokeWidth={1}
                strokeOpacity={0.12}
                className="text-ink"
              />
            </Svg>
          </View>
        )}

        {/* Floating active circle cradled inside the U-notch */}
        {barWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            className="absolute rounded-full border-2 border-surface bg-primary shadow-raised"
            style={[
              {
                top: CIRCLE_TOP,
                left: 0,
                width: CIRCLE_SIZE,
                height: CIRCLE_SIZE,
              },
              circleSlideStyle,
            ]}
          />
        )}

        {/* Interactive tab slots */}
        <View
          className="h-full flex-row items-center"
          style={{ paddingHorizontal: INNER_PAD }}
        >
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const meta = TAB_META[route.name] ?? {
              label: route.name,
              icon: "home" as IconName,
              activeIcon: "homeFill" as IconName,
            };

            const onPress = () => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                Haptics.selectionAsync().catch(() => {});
                navigateToTab(route.key);
              }
            };

            const onLongPress = () => {
              emitter.emit({
                type: "tabLongPress",
                target: route.key,
              });
            };

            return (
              <TabItem
                key={route.key}
                meta={meta}
                focused={focused}
                onPress={onPress}
                onLongPress={onLongPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}
