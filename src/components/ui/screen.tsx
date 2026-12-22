import { StatusBar, type StatusBarStyle } from "expo-status-bar";
import type { ReactNode } from "react";
import {
  ScrollView,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { cn } from "@/lib/cn";

type Edge = "top" | "bottom";

export type ScreenProps = Omit<
  ScrollViewProps,
  "style" | "contentContainerStyle"
> & {
  children: ReactNode;
  /** Render inside a ScrollView (default true). Set false for fixed or centered screens. */
  scroll?: boolean;
  /** Safe-area edges to pad. Defaults to ["top"] for screens inside NativeTabs. */
  edges?: readonly Edge[];
  /** Extra padding added to the top edge (px). Defaults to 8 when "top" is in edges. */
  topOffset?: number;
  /** Extra padding added to the bottom edge (px). Defaults to 32 for scroll screens, 0 otherwise. */
  bottomOffset?: number;
  statusBarStyle?: StatusBarStyle;
  className?: string;
  contentContainerClassName?: string;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

// Cross-platform screen wrapper. Applies explicit safe-area insets with
// contentInsetAdjustmentBehavior="never" so Android edge-to-edge and iOS
// behave identically without content colliding with status or nav bars.
export function Screen({
  children,
  scroll = true,
  edges = ["top"],
  topOffset,
  bottomOffset,
  statusBarStyle = "dark",
  className,
  contentContainerClassName,
  style,
  contentContainerStyle,
  keyboardShouldPersistTaps = "handled",
  keyboardDismissMode = "on-drag",
  ...scrollProps
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const hasTop = edges.includes("top");
  const hasBottom = edges.includes("bottom");

  const paddingTop = (hasTop ? insets.top : 0) + (topOffset ?? (hasTop ? 8 : 0));
  const paddingBottom =
    (hasBottom ? insets.bottom : 0) + (bottomOffset ?? (scroll ? 32 : 0));

  if (!scroll) {
    return (
      <View
        className={cn("flex-1 bg-surface", className)}
        style={[{ paddingTop, paddingBottom }, style]}
      >
        <StatusBar style={statusBarStyle} />
        {children}
      </View>
    );
  }

  return (
    <ScrollView
      className={cn("flex-1 bg-surface", className)}
      style={style}
      contentContainerClassName={contentContainerClassName}
      contentContainerStyle={[{ paddingTop, paddingBottom }, contentContainerStyle]}
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      keyboardDismissMode={keyboardDismissMode}
      {...scrollProps}
    >
      <StatusBar style={statusBarStyle} />
      {children}
    </ScrollView>
  );
}
