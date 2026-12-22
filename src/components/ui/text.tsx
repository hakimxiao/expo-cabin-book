import {
  Platform,
  Text as RNText,
  type TextProps as RNTextProps,
} from "react-native";

import { cn } from "@/lib/cn";

import { tones, type Tone } from "./tones";

// The type ramp. Each step pairs a size token with a font family, since
// custom fonts get their weight from the family, not from fontWeight.
export const textVariants = {
  display: "font-jakarta-bold text-display",
  jumbo: "font-jakarta-bold text-jumbo",
  hero: "font-jakarta-bold text-hero",
  headline: "font-jakarta-bold text-headline",
  heading: "font-jakarta-bold text-heading",
  stayTitle: "font-jakarta-bold text-stay-title",
  stat: "font-jakarta-bold text-stat",
  cardTitle: "font-jakarta-bold text-card-title",
  title: "font-jakarta-bold text-title",
  subtitle: "font-jakarta-semibold text-subtitle",
  body: "font-jakarta text-body",
  lead: "font-jakarta-medium text-lead",
  label: "font-jakarta-medium text-label",
  link: "font-jakarta-semibold text-label underline",
  button: "font-jakarta-semibold text-button",
  buttonSecondary: "font-jakarta-medium text-button",
  caption: "font-jakarta-medium text-caption",
  footnote: "font-jakarta-medium text-footnote",
} as const;

export type TextVariant = keyof typeof textVariants;

// On Android, CustomLineHeightSpan shrinks fm.bottom on the last line whenever
// lineHeight < 1.26 * fontSize (Plus Jakarta Sans's natural span), clipping
// descenders (y/g/j/p/q). Extra bottom padding restores canvas room for those
// tails while a matching negative margin keeps outer spacing unchanged.
const androidDescenderPad: Partial<Record<TextVariant, number>> = {
  display: 10,
  jumbo: 12,
  hero: 10,
  headline: 8,
  heading: 3,
  stayTitle: 6,
  stat: 2,
  cardTitle: 4,
  lead: 2,
};

export type TextProps = RNTextProps & {
  variant?: TextVariant;
  tone?: Tone;
  className?: string;
};

export function Text({
  variant = "body",
  tone = "ink",
  className,
  style,
  ...props
}: TextProps) {
  const isAndroid = Platform.OS === "android";
  const pad = isAndroid ? androidDescenderPad[variant] : undefined;

  return (
    <RNText
      className={cn(textVariants[variant], tones[tone], className)}
      style={[
        isAndroid ? { includeFontPadding: false } : undefined,
        pad ? { paddingBottom: pad, marginBottom: -pad } : undefined,
        style,
      ]}
      {...props}
    />
  );
}
