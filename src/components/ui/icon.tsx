import { SymbolView } from "expo-symbols";
import medium from "expo-symbols/androidWeights/medium";
import { styled } from "nativewind";

import { cn } from "@/lib/cn";

import { icons, type IconName } from "./icons";
import { tones, type Tone } from "./tones";

const StyledSymbol = styled(SymbolView, {
  className: { target: "style", nativeStyleMapping: { color: "tintColor" } },
});

export function Icon({
  name,
  size = 24,
  tone = "ink",
  className,
}: {
  name: IconName;
  size?: number;
  tone?: Tone;

  className?: string;
}) {
  return (
    <StyledSymbol
      name={icons[name]}
      size={size}
      weight={{ ios: "medium", android: medium }}
      className={cn(tones[tone], className)}
      style={{ width: size, height: size }}
    />
  );
}
