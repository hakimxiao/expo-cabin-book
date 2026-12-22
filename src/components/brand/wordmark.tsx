import { Image as RNImage } from "expo-image";
import { styled } from "nativewind";

const Image = styled(RNImage, { className: "style" });

// Native viewBox is 272x56 (~4.86:1). Width/height preserve the exact aspect ratio.
const sizes = {
  lg: { width: 150, height: 31 },
  header: { width: 136, height: 28 },
  md: { width: 97, height: 20 },
} as const;

export function Wordmark({ size = "lg" }: { size?: keyof typeof sizes }) {
  return (
    <Image
      source={require("@/assets/images/roam-wordmark.svg")}
      contentFit="contain"
      accessibilityRole="header"
      accessibilityLabel="roam"
      accessibilityIgnoresInvertColors
      style={sizes[size]}
    />
  );
}
