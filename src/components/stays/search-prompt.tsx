import { Icon, PressableScale } from "@/components/ui";
import { cn } from "@/lib/cn";
import * as Haptics from "expo-haptics";
import { Ref } from "react";
import { TextInput, View, type StyleProp, type TextInputInstance, type ViewStyle } from "react-native";

export const PROMPT_SUGGESTION = "quiet pet friendly cabin with hot tub";

export function SearchPrompt({
  onChangeText,
  onSubmit,
  value,
  autoFocus,
  className,
  ref,
  style,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: (text: string) => void;
  autoFocus?: boolean;
  ref?: Ref<TextInputInstance>;
  className?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const send = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onSubmit(value.trim() || PROMPT_SUGGESTION);
  };

  return (
    <View
      className={cn(
        "h-16 flex-row items-center gap-3 rounded-full bg-lavender pr-2 pl-5",
        className,
      )}
      style={style}
    >
      <Icon name="sparkles" size={24} />
      <TextInput
        ref={ref}
        accessibilityLabel="Describe your stay"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={() => value.trim() && send()}
        autoFocus={autoFocus}
        placeholder={PROMPT_SUGGESTION}
        returnKeyType="search"
        submitBehavior="blurAndSubmit"
        autoCorrect={false}
        style={{ includeFontPadding: false }}
        textAlignVertical="center"
        underlineColorAndroid="transparent"
        className="h-full flex-1 font-jakarta-medium text-ink placeholder:text-ink selection:text-accent"
      />
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Search stays"
        onPress={send}
        className="size-12 items-center justify-center rounded-full bg-surface"
      >
        <Icon name="arrowUpRight" size={22} />
      </PressableScale>
    </View>
  );
}
