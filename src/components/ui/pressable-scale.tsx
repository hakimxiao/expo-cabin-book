import { motion } from "@/theme";
import { useState, type ReactNode } from "react";
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

export type PressableScaleProps = Omit<PressableProps, "style" | "children"> & {
  children?: ReactNode;
  transitionProperty?: ("backgroundColor" | "borderColor" | "opacity")[];
  className?: string;
  style?: StyleProp<ViewStyle>;
};

export function PressableScale({
  transitionProperty = [],
  onPressIn,
  onPressOut,
  children,
  className,
  style,
  ...props
}: PressableScaleProps) {
  const reduced = useReducedMotion();
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      pressRetentionOffset={16}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      {...props}
    >
      <Animated.View
        className={className}
        style={[
          {
            transform: [
              { scale: pressed && !reduced ? motion.press.scale : 1 },
            ],
            transitionProperty: ["transform", ...transitionProperty],
            transitionDuration: [
              motion.press.duration,
              ...transitionProperty.map(() => motion.fast),
            ],
            transitionTimingFunction: motion.cssEaseOut,
          },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
