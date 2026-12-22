import { useCanGoBack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Wordmark } from "@/components/brand/wordmark";
import { IconButton, Text } from "@/components/ui";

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
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerClassName="grow justify-between px-6"
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 16,
      }}
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
    >
      <StatusBar style="dark" />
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
        <Text
          variant="headline"
          accessibilityRole="header"
          className="mt-8 h-24"
        >
          {title}
        </Text>
        <Text tone="muted" className="max-w-70 mb-2">
          {body}
        </Text>
        <View className="mt-6">{children}</View>
      </View>
      <View className="mt-10">{footer}</View>
    </ScrollView>
  );
}
