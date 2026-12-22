import { View } from "react-native";

import { TAB_BAR_CLEARANCE } from "@/components/navigation/curved-tab-bar";
import { Icon, Screen, Text } from "@/components/ui";

export default function Trips() {
  return (
    <Screen
      scroll={false}
      edges={["top", "bottom"]}
      topOffset={0}
      bottomOffset={TAB_BAR_CLEARANCE}
      className="items-center justify-center gap-3 px-8"
    >
      <View className="size-16 items-center justify-center rounded-full bg-surface-muted">
        <Icon name="calendar" size={28} />
      </View>
      <Text variant="title">No trips yet</Text>
      <Text tone="muted" className="text-center">
        Stays you book will show up here.
      </Text>
    </Screen>
  );
}
