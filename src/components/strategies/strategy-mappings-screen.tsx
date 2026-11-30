import { StrategyAccessNotice } from "@/components/strategies/strategy-access-notice";
import ScreenLayout from "@/components/ui/ScreenLayout";
import { useCategories } from "@/hooks/use-categories";
import { useWorkspaceStrategy } from "@/hooks/use-workspace-strategy";
import { useBackendSync } from "@/hooks/useBackendSync";
import { getCategoryDisplay } from "@/lib/category-display";
import { hapticSelection } from "@/lib/haptics";
import { bucketHintKey, bucketNameKey } from "@/lib/strategy-i18n";
import { FontAwesome6 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";

type Assignments = Record<string, string | null>;

/** Map each expense category to a bucket of the active strategy. */
export function StrategyMappingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { currentWorkspace } = useBackendSync();
  const workspaceId = currentWorkspace?.id;
  const { config, activeDefinition, isLoading, isSaving, error, saveMappings } =
    useWorkspaceStrategy(workspaceId);
  const { categories, isLoading: isLoadingCategories } = useCategories({ workspaceId });
  const [draft, setDraft] = useState<Assignments | null>(null);

  const expenseCategories = useMemo(
    () => categories.filter((category) => category.type === "expense"),
    [categories],
  );
  const savedAssignments = useMemo<Assignments>(
    () =>
      Object.fromEntries(
        (config?.strategy?.mappings ?? []).map((mapping) => [
          mapping.categoryId,
          mapping.bucketKey,
        ]),
      ),
    [config],
  );
  const assignments = draft ?? savedAssignments;
  const expenseBuckets = (activeDefinition?.buckets ?? []).filter(
    (bucket) => bucket.kind === "expenses",
  );

  if ((isLoading && !config) || (isLoadingCategories && categories.length === 0)) {
    return (
      <ScreenLayout background="modal" edges={["bottom"]} className="items-center justify-center">
        <ActivityIndicator size="large" color="hsl(144, 16%, 37%)" />
      </ScreenLayout>
    );
  }

  if (config && !config.canManage) {
    return <StrategyAccessNotice config={config} />;
  }

  // Strategies with a single expense bucket (80/20) need no mapping.
  if (activeDefinition?.defaultBucketKey) {
    return (
      <ScreenLayout background="modal" edges={["bottom"]} className="px-6">
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-center text-base text-muted-foreground">
            {t("strategies.defaultBucketInfo", {
              bucket: t(bucketNameKey(activeDefinition.defaultBucketKey)),
            })}
          </Text>
          <Pressable
            className="rounded-2xl bg-brand px-5 py-3"
            onPress={() => router.back()}
            accessibilityRole="button"
          >
            <Text className="font-semibold text-brand-foreground">{t("workspaces.goBack")}</Text>
          </Pressable>
        </View>
      </ScreenLayout>
    );
  }

  const assign = (categoryId: string, bucketKey: string | null) => {
    hapticSelection();
    setDraft({ ...assignments, [categoryId]: bucketKey });
  };

  const save = async () => {
    const saved = await saveMappings({
      mappings: expenseCategories.map((category) => ({
        categoryId: category.id,
        bucketKey: assignments[category.id] ?? null,
      })),
    });

    if (saved) {
      router.back();
    }
  };

  const options: { key: string | null; label: string }[] = [
    ...expenseBuckets.map((bucket) => ({ key: bucket.key, label: t(bucketNameKey(bucket.key)) })),
    { key: null, label: t("strategies.unassignedOption") },
  ];

  return (
    <ScreenLayout background="modal" edges={["bottom"]} className="flex-1">
      <ScrollView
        className="flex-1 px-6"
        contentContainerClassName="gap-3 pb-8 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-sm text-muted-foreground">{t("strategies.mappingsHint")}</Text>

        <View className="gap-1 rounded-2xl bg-muted px-4 py-3">
          {expenseBuckets.map((bucket) => (
            <Text key={bucket.key} className="text-xs text-muted-foreground">
              <Text className="font-semibold text-card-foreground">
                {t(bucketNameKey(bucket.key))}:
              </Text>{" "}
              {t(bucketHintKey(bucket.key))}
            </Text>
          ))}
        </View>

        {error ? <Text className="text-sm text-destructive">{error}</Text> : null}

        {expenseCategories.map((category) => {
          const display = getCategoryDisplay(category);
          const current = assignments[category.id] ?? null;

          return (
            <View key={category.id} className="rounded-2xl border border-border bg-card p-3">
              <View className="flex-row items-center">
                <View
                  className={`size-9 items-center justify-center rounded-full ${display.iconBackgroundClassName}`}
                >
                  <FontAwesome6 name={display.icon} size={14} color={display.iconColor} />
                </View>
                <Text className="ml-3 flex-1 text-base font-semibold text-card-foreground">
                  {category.name}
                </Text>
              </View>

              <View className="mt-3 flex-row flex-wrap gap-2">
                {options.map((option) => {
                  const isActive = option.key === current;

                  return (
                    <Pressable
                      key={option.key ?? "none"}
                      className={`rounded-full px-3 py-1.5 ${
                        isActive ? "bg-brand" : "bg-muted"
                      }`}
                      onPress={() => assign(category.id, option.key)}
                      disabled={isSaving}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isActive }}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          isActive ? "text-brand-foreground" : "text-card-foreground"
                        }`}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View className="bg-card px-6 pb-6 pt-4">
        <Pressable
          className={`items-center rounded-2xl py-4 ${isSaving ? "bg-muted" : "bg-brand"}`}
          onPress={() => void save()}
          disabled={isSaving}
          accessibilityRole="button"
        >
          {isSaving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-base font-semibold text-brand-foreground">
              {t("strategies.saveMappings")}
            </Text>
          )}
        </Pressable>
      </View>
    </ScreenLayout>
  );
}
