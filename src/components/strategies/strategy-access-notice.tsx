import ScreenLayout from "@/components/ui/ScreenLayout";
import type { StrategyConfig } from "@/services/strategies/strategy.types";
import { Href, useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

/** Shown in configuration screens to users who cannot manage the strategy. */
export function StrategyAccessNotice({ config }: { config: StrategyConfig }) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <ScreenLayout background="modal" edges={["bottom"]} className="px-6">
      <View className="flex-1 items-center justify-center gap-4">
        <Text className="text-center text-base text-muted-foreground">
          {config.isAvailable ? t("strategies.ownerOnly") : t("premium.errors.required")}
        </Text>
        <Pressable
          className="rounded-2xl bg-brand px-5 py-3"
          onPress={() =>
            config.isAvailable ? router.back() : router.replace("/paywall" as Href)
          }
          accessibilityRole="button"
        >
          <Text className="font-semibold text-brand-foreground">
            {config.isAvailable ? t("workspaces.goBack") : t("workspaces.readOnly.renew")}
          </Text>
        </Pressable>
      </View>
    </ScreenLayout>
  );
}
