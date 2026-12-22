import { styled } from "nativewind";
import type { ComponentType } from "react";
import { Switch, type SwitchProps } from "react-native";

// Maps token classes onto trackColor.true, trackColor.false, and thumbColor so
// Android Material Switch matches Roam's palette instead of the system accent.
const StyledSwitch = styled(Switch as ComponentType<SwitchProps>, {
  className: {
    target: false,
    nativeStyleMapping: {
      color: "trackColor.true",
      borderColor: "trackColor.false",
      backgroundColor: "thumbColor",
    },
  },
});

export function Toggle(props: Omit<SwitchProps, "trackColor" | "thumbColor">) {
  return (
    <StyledSwitch className="text-primary border-border bg-surface" {...props} />
  );
}
