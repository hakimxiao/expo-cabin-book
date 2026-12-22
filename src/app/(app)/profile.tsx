import { useAuth, useUser } from "@clerk/expo";
import { useState } from "react";
import { View } from "react-native";

import { TAB_BAR_CLEARANCE } from "@/components/navigation/curved-tab-bar";
import { Avatar, Button, Screen, Text } from "@/components/ui";

export default function Profile() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const [signingOut, setSigningOut] = useState(false);

  const leave = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Screen
      edges={["top", "bottom"]}
      topOffset={24}
      bottomOffset={TAB_BAR_CLEARANCE}
      contentContainerClassName="gap-8 px-5"
    >
      <View className="items-center gap-3">
        <Avatar
          imageUrl={user?.hasImage ? user.imageUrl : null}
          name={user?.firstName}
        />
        <View className="items-center gap-1">
          <Text variant="heading">{user?.fullName || "Your profile"}</Text>
          <Text tone="muted">{user?.primaryEmailAddress?.emailAddress}</Text>
        </View>
      </View>
      <Button
        title="Sign out"
        variant="secondary"
        loading={signingOut}
        onPress={leave}
      />
    </Screen>
  );
}
