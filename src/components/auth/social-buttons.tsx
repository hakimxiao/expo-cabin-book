import { useSSO } from "@clerk/expo";
import { styled } from "nativewind";
import { useState, type ComponentType, type ReactNode } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  View,
  type ActivityIndicatorProps,
} from "react-native";

import { GoogleMark } from "@/components/onboarding/google-mark";
import { Icon, Text } from "@/components/ui";
import { authErrorMessage } from "@/lib/auth/errors";

type Provider = "oauth_google" | "oauth_apple";

const Spinner = styled(ActivityIndicator as ComponentType<ActivityIndicatorProps>, {
  className: { target: "style", nativeStyleMapping: { color: "color" } },
});

const providers: { id: Provider; title: string; mark: ReactNode }[] = [
  { id: "oauth_google", title: "Continue with Google", mark: <GoogleMark /> },
  ...(Platform.OS === "ios"
    ? [
        {
          id: "oauth_apple" as const,
          title: "Continue with Apple",
          mark: <Icon name="apple" size={26} />,
        },
      ]
    : []),
];

export function SocialButtons({
  disabled,
  onBusyChange,
  onError,
}: {
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onError: (message: string) => void;
}) {
  const { startSSOFlow } = useSSO();
  const [busy, setBusy] = useState<Provider | null>(null);

  const start = async (provider: Provider) => {
    setBusy(provider);
    onBusyChange?.(true);
    try {
      const { createdSessionId, setActive, signUp } = await startSSOFlow({
        strategy: provider,
      });
      if (createdSessionId) {
        await setActive?.({ session: createdSessionId });
      } else if (signUp?.status === "missing_requirements") {
        onError(
          "We couldn't finish setting up your account. Try signing up with email.",
        );
      }
    } catch (e) {
      onError(authErrorMessage(e));
    } finally {
      setBusy(null);
      onBusyChange?.(false);
    }
  };

  const single = providers.length === 1;

  return (
    <View className="mt-3 gap-4">
      {providers.map((p) => {
        const inactive = disabled || busy !== null;
        return (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={p.title}
            accessibilityState={{ disabled: inactive, busy: busy === p.id }}
            disabled={inactive}
            onPress={() => start(p.id)}
            className={
              single
                ? "h-12 flex-row items-center justify-center gap-3 rounded-full border border-border bg-surface px-6 active:opacity-70"
                : "h-12 flex-row items-center gap-7 rounded-full border border-border bg-surface pl-18 active:opacity-70"
            }
          >
            <View className={single ? "items-center" : "w-9 items-center"}>
              {busy === p.id ? <Spinner className="text-ink" /> : p.mark}
            </View>
            <Text variant="buttonSecondary">{p.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
