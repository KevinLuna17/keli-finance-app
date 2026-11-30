import { StrategyAccessNotice } from "@/components/strategies/strategy-access-notice";
import ScreenLayout from "@/components/ui/ScreenLayout";
import { useWorkspaceStrategy } from "@/hooks/use-workspace-strategy";
import { useBackendSync } from "@/hooks/useBackendSync";
import { hapticSelection } from "@/lib/haptics";
import {
  bucketNameKey,
  strategyDescriptionKey,
  strategyNameKey,
} from "@/lib/strategy-i18n";
import { Href, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";

/** Choose, change or remove the workspace strategy. Never applied automatically. */
export function StrategyPickerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { currentWorkspace } = useBackendSync();
  const { catalog, config, isLoading, isSaving, error, apply, remove } =
    useWorkspaceStrategy(currentWorkspace?.id);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  if (isLoading && !config) {
    return (
      <ScreenLayout background="modal" edges={["bottom"]} className="items-center justify-center">
        <ActivityIndicator size="large" color="hsl(144, 16%, 37%)" />
      </ScreenLayout>
    );
  }

  if (config && !config.canManage) {
    return <StrategyAccessNotice config={config} />;
  }

  const currentKey = config?.strategy?.strategyKey ?? null;
  const effectiveKey = selectedKey ?? currentKey;
  const isUnchanged = !effectiveKey || effectiveKey === currentKey;

  const doApply = async (strategyKey: string) => {
    const applied = await apply(strategyKey);

    if (!applied) {
      return;
    }

    const definition = catalog.find((strategy) => strategy.key === strategyKey);

    if (definition?.defaultBucketKey) {
      router.back();
    } else {
      router.replace("/strategy/mappings" as Href);
    }
  };

  const confirmApply = () => {
    if (!effectiveKey || isUnchanged) {
      return;
    }

    if (currentKey && (config?.strategy?.mappings.length ?? 0) > 0) {
      Alert.alert(t("strategies.changeConfirmTitle"), t("strategies.changeConfirmMessage"), [
        { text: t("cancel"), style: "cancel" },
        { text: t("strategies.change"), onPress: () => void doApply(effectiveKey) },
      ]);
      return;
    }

    void doApply(effectiveKey);
  };

  const confirmRemove = () => {
    Alert.alert(t("strategies.removeConfirmTitle"), t("strategies.removeConfirmMessage"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("strategies.remove"),
        style: "destructive",
        onPress: () => {
          void remove().then((removed) => {
            if (removed) {
              router.back();
            }
          });
        },
      },
    ]);
  };

  return (
    <ScreenLayout background="modal" edges={["bottom"]} className="flex-1">
      <ScrollView
        className="flex-1 px-6"
        contentContainerClassName="gap-3 pb-8 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-2xl bg-muted px-4 py-3">
          <Text className="text-sm text-muted-foreground">{t("strategies.disclaimer")}</Text>
        </View>

        {error ? <Text className="text-sm text-destructive">{error}</Text> : null}

        {catalog.map((strategy) => {
          const isSelected = strategy.key === effectiveKey;

          return (
            <Pressable
              key={strategy.key}
              className={`rounded-2xl border-2 bg-card p-4 ${
                isSelected ? "border-brand dark:border-primary" : "border-border"
              }`}
              onPress={() => {
                hapticSelection();
                setSelectedKey(strategy.key);
              }}
              disabled={isSaving}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-card-foreground">
                  {t(strategyNameKey(strategy.key))}
                </Text>
                {strategy.key === currentKey ? (
                  <View className="rounded-full bg-brand/15 px-2 py-0.5">
                    <Text className="text-xs font-semibold text-card-foreground">
                      {t("strategies.current")}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text className="mt-1 text-sm text-muted-foreground">
                {t(strategyDescriptionKey(strategy.key))}
              </Text>
              <View className="mt-3 flex-row flex-wrap gap-2">
                {strategy.buckets.map((bucket) => (
                  <View key={bucket.key} className="rounded-full bg-muted px-3 py-1">
                    <Text className="text-xs font-semibold text-card-foreground">
                      {bucket.targetPercent}% {t(bucketNameKey(bucket.key))}
                    </Text>
                  </View>
                ))}
              </View>
            </Pressable>
          );
        })}

        {currentKey ? (
          <Pressable
            className="mt-3 items-center rounded-2xl border border-destructive/40 py-4"
            onPress={confirmRemove}
            disabled={isSaving}
            accessibilityRole="button"
          >
            <Text className="text-base font-semibold text-destructive">
              {t("strategies.remove")}
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View className="bg-card px-6 pb-6 pt-4">
        <Pressable
          className={`items-center rounded-2xl py-4 ${
            isUnchanged || isSaving ? "bg-muted" : "bg-brand"
          }`}
          onPress={confirmApply}
          disabled={isUnchanged || isSaving}
          accessibilityRole="button"
          accessibilityState={{ disabled: isUnchanged || isSaving }}
        >
          {isSaving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text
              className={`text-base font-semibold ${
                isUnchanged ? "text-muted-foreground" : "text-brand-foreground"
              }`}
            >
              {currentKey ? t("strategies.change") : t("strategies.apply")}
            </Text>
          )}
        </Pressable>
      </View>
    </ScreenLayout>
  );
}
