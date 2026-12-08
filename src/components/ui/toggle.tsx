import { styled } from "nativewind";
import { Switch, type SwitchProps } from "react-native";

const StyledSwitch = styled(Switch, {
  className: {
    target: false,
    nativeStyleMapping: { color: "trackColor.true" },
  },
});

export function Toggle(props: Omit<SwitchProps, "trackColor">) {
  return <StyledSwitch className="text-primary" {...props} />;
}
