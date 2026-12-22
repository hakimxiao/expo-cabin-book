import { Image as RNImage } from "expo-image";
import { styled } from "nativewind";

const Image = styled(RNImage, { className: "style" });

export function GoogleMark() {
  return (
    <Image
      source={require("@/assets/images/google-logo.svg")}
      contentFit="contain"
      accessibilityIgnoresInvertColors
      className="size-5"
    />
  );
}
