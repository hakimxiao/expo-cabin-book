import { useCanGoBack, useRouter } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";

import { Wordmark } from "@/components/brand/wordmark";
import { IconButton, Screen, Text } from "@/components/ui";

export function AuthScreen({
  title,
  body,
  children,
  footer,
}: {
  title: string;
  body: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (
    <Screen
      edges={["top", "bottom"]}
      topOffset={8}
      bottomOffset={16}
      contentContainerClassName="grow justify-between px-6"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
    >
      <View>
        <View className="-ml-1 h-12 flex-row items-center justify-between">
          {canGoBack ? (
            <IconButton
              icon="arrowLeft"
              variant="outline"
              size="nav"
              accessibilityLabel="Back"
              onPress={() => router.back()}
            />
          ) : (
            <View />
          )}
          <Wordmark size="md" />
        </View>
        <Text variant="headline" accessibilityRole="header" className="mt-8">
          {title}
        </Text>
        <Text tone="muted" className="mt-3 max-w-70">
          {body}
        </Text>
        <View className="mt-6">{children}</View>
      </View>
      <View className="mt-10">{footer}</View>
    </Screen>
  );
}
