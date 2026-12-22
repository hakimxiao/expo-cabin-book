import { TAB_BAR_CLEARANCE } from "@/components/navigation/curved-tab-bar";
import { PropertyCard } from "@/components/stays/property-card";
import { SearchPrompt } from "@/components/stays/search-prompt";
import { Badge, Screen, Text } from "@/components/ui";
import type { Property } from "@/data/properties";
import { describeQuery } from "@/lib/search/parse";
import { searchProperties } from "@/lib/search/search";
import { motion } from "@/theme";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { View, type TextInputInstance } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";

const MAX_STAGGERED = 6;

export default function Search() {
  const router = useRouter();
  const { q = "" } = useLocalSearchParams<{ q?: string }>();
  const [text, setText] = useState(q);
  const [shownQ, setShownQ] = useState(q);
  const input = useRef<TextInputInstance>(null);

  if (q !== shownQ) {
    setShownQ(q);
    setText(q);
  }

  useFocusEffect(
    useCallback(() => {
      if (!q) input.current?.focus();
    }, [q]),
  );

  const { query, results } = useMemo(() => searchProperties(q), [q]);
  const constraints = describeQuery(query);

  return (
    <Screen
      edges={["top", "bottom"]}
      bottomOffset={TAB_BAR_CLEARANCE}
      contentContainerClassName="px-5"
    >
      <SearchPrompt
        ref={input}
        value={text}
        onChangeText={setText}
        onSubmit={(next) => router.setParams({ q: next })}
      />

      {results.length > 0 ? (
        <>
          <Text
            variant="caption"
            tone="muted"
            className="mt-4"
            accessibilityLiveRegion="polite"
          >
            {results.length === 1 ? "1 stay" : `${results.length} stays`}
            {q ? " ranked for you" : " by rating"}
          </Text>
          <View key={q} className="mt-4 gap-5">
            {results.map((property, index) => (
              <ResultCard key={property.id} property={property} index={index} />
            ))}
          </View>
        </>
      ) : (
        <View className="mt-10 items-center gap-4 px-4">
          <Text variant="title" className="text-center">
            No stays match that yet
          </Text>
          {constraints.length > 0 && (
            <>
              <Text tone="muted" className="text-center">
                Every stay has to meet these:
              </Text>
              <View className="flex-row flex-wrap justify-center gap-2">
                {constraints.map((label) => (
                  <Badge key={label} label={label} tone="info" />
                ))}
              </View>
            </>
          )}
        </View>
      )}
    </Screen>
  );
}

function ResultCard({
  property,
  index,
}: {
  property: Property;
  index: number;
}) {
  const entering = useMemo(
    () =>
      FadeInDown.duration(motion.base)
        .delay(Math.min(index, MAX_STAGGERED) * motion.stagger)
        .easing(motion.easeOut)
        .reduceMotion(ReduceMotion.System),
    [index],
  );

  return (
    <Animated.View entering={entering}>
      <PropertyCard property={property} />
    </Animated.View>
  );
}
