import React from "react";
import { Pressable, Text, View } from "react-native";

type PlanOptionProps = {
  title: string;
  price: string;
  detail?: string | null;
  badge?: string | null;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function PlanOption({
  title,
  price,
  detail,
  badge,
  selected,
  disabled = false,
  onPress,
}: PlanOptionProps) {
  return (
    <Pressable
      className={`flex-row items-center rounded-2xl border-2 bg-card px-4 py-4 ${
        selected ? "border-brand dark:border-primary" : "border-border"
      }`}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
    >
      <View
        className={`size-5 items-center justify-center rounded-full border-2 ${
          selected ? "border-brand dark:border-primary" : "border-muted-foreground/50"
        }`}
      >
        {selected ? <View className="size-2.5 rounded-full bg-brand dark:bg-primary" /> : null}
      </View>

      <View className="ml-3 flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-semibold text-card-foreground">{title}</Text>
          {badge ? (
            <View className="rounded-full bg-accent/25 px-2 py-0.5">
              <Text className="text-xs font-bold text-foreground">{badge}</Text>
            </View>
          ) : null}
        </View>
        {detail ? <Text className="mt-0.5 text-xs text-muted-foreground">{detail}</Text> : null}
      </View>

      <Text className="ml-2 text-base font-bold text-card-foreground">{price}</Text>
    </Pressable>
  );
}
