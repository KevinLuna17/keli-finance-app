import { useFormatCurrency } from "@/hooks/use-format-currency";
import { useWorkspaceStrategy } from "@/hooks/use-workspace-strategy";
import { useBackendSync } from "@/hooks/useBackendSync";
import { formatMonthName, formatSavingsRate } from "@/lib/statistics-helpers";
import { bucketNameKey, strategyNameKey } from "@/lib/strategy-i18n";
import type {
  StrategyBucketProgress,
  StrategyBucketStatus,
} from "@/services/strategies/strategy.types";
import { FontAwesome6 } from "@expo/vector-icons";
import { Href, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useRef } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

const STATUS_BAR_CLASS: Record<StrategyBucketStatus, string> = {
  on_track: "bg-success",
  over: "bg-destructive",
  under: "bg-accent",
  no_income: "bg-muted-foreground/40",
};

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <View className="rounded-2xl bg-card p-4 shadow-sm dark:shadow-none">{children}</View>
  );
}

function BucketRow({ bucket }: { bucket: StrategyBucketProgress }) {
  const { t, i18n } = useTranslation();
  const { format } = useFormatCurrency();
  const actual = bucket.actualPercent;
  // The bar is relative to the target: a full bar means the target was reached.
  const fill =
    actual === null ? 0 : Math.max(0, Math.min(actual / bucket.targetPercent, 1));

  return (
    <View className="gap-1.5">
      <View className="flex-row items-baseline justify-between">
        <Text className="text-sm font-semibold text-card-foreground">
          {t(bucketNameKey(bucket.key))}
        </Text>
        <Text className="text-xs text-muted-foreground">
          {actual === null
            ? t("strategies.targetOnly", {
                target: formatSavingsRate(bucket.targetPercent, i18n.language),
              })
            : t("strategies.progressOf", {
                actual: formatSavingsRate(actual, i18n.language),
                target: formatSavingsRate(bucket.targetPercent, i18n.language),
              })}
        </Text>
      </View>
      <View className="h-2 overflow-hidden rounded-full bg-muted">
        <View
          className={`h-2 rounded-full ${STATUS_BAR_CLASS[bucket.status]}`}
          style={{ width: `${fill * 100}%` }}
        />
      </View>
      <View className="flex-row justify-between">
        <Text className="text-xs text-muted-foreground">{format(bucket.amountInCents)}</Text>
        {bucket.status !== "no_income" ? (
          <Text className="text-xs font-semibold text-muted-foreground">
            {t(`strategies.status.${bucket.status}`)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Financial strategy summary on the Statistics tab (Keli Plus).
 * Everything shown is computed by the backend.
 */
export function StrategyCard() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { format } = useFormatCurrency();
  const { currentWorkspace } = useBackendSync();
  const isFirstFocus = useRef(true);
  const { config, progress, activeDefinition, isLoading, error, refresh } =
    useWorkspaceStrategy(currentWorkspace?.id);
  const isOwner = currentWorkspace?.role === "owner";

  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }

      void refresh();
    }, [refresh]),
  );

  if (isLoading && !config) {
    return (
      <CardShell>
        <ActivityIndicator color="hsl(144, 16%, 37%)" />
      </CardShell>
    );
  }

  if (error || !config) {
    return null;
  }

  // No strategy yet: only the owner can choose one.
  if (!config.strategy) {
    if (!isOwner) {
      return null;
    }

    return (
      <CardShell>
        <View className="flex-row items-center gap-2">
          <FontAwesome6 name="chart-pie" size={16} color="#508A67" />
          <Text className="flex-1 text-base font-bold text-card-foreground">
            {t("strategies.emptyTitle")}
          </Text>
          {!config.isAvailable ? (
            <View className="rounded-full bg-accent/20 px-2 py-0.5">
              <Text className="text-xs font-bold text-foreground">{t("premium.badge")}</Text>
            </View>
          ) : null}
        </View>
        <Text className="mt-2 text-sm text-muted-foreground">{t("strategies.emptyBody")}</Text>
        <Pressable
          className="mt-4 items-center rounded-2xl bg-brand py-3"
          onPress={() =>
            router.push((config.isAvailable ? "/strategy" : "/paywall") as Href)
          }
          accessibilityRole="button"
        >
          <Text className="font-semibold text-brand-foreground">{t("strategies.choose")}</Text>
        </Pressable>
      </CardShell>
    );
  }

  const strategyName = t(strategyNameKey(config.strategy.strategyKey));

  // Owner without Keli Plus: hidden but kept.
  if (!config.isAvailable) {
    return (
      <CardShell>
        <View className="flex-row items-center gap-2">
          <FontAwesome6 name="pause" size={14} color="#D4A72C" />
          <Text className="text-base font-bold text-card-foreground">
            {t("strategies.pausedTitle")}
          </Text>
        </View>
        <Text className="mt-2 text-sm text-muted-foreground">
          {isOwner
            ? t("strategies.pausedBody", { name: strategyName })
            : t("strategies.pausedMemberBody", { name: strategyName })}
        </Text>
        {isOwner ? (
          <Pressable
            className="mt-3 self-start"
            onPress={() => router.push("/paywall" as Href)}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text className="text-sm font-semibold text-brand dark:text-primary">
              {t("workspaces.readOnly.renew")}
            </Text>
          </Pressable>
        ) : null}
      </CardShell>
    );
  }

  return (
    <CardShell>
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">
            {t("strategies.cardTitle")}
          </Text>
          <Text className="mt-0.5 text-lg font-bold text-card-foreground">{strategyName}</Text>
          {progress ? (
            <Text className="text-xs text-muted-foreground">
              {formatMonthName(progress.period.year, progress.period.month, i18n.language)}
            </Text>
          ) : null}
        </View>
        {config.canManage ? (
          <Pressable
            onPress={() => router.push("/strategy" as Href)}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text className="text-sm font-semibold text-brand dark:text-primary">
              {t("strategies.configure")}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {progress ? (
        <>
          {progress.incomeInCents <= 0 ? (
            <Text className="mt-3 text-sm text-muted-foreground">{t("strategies.noIncome")}</Text>
          ) : null}

          <View className="mt-4 gap-4">
            {progress.buckets.map((bucket) => (
              <BucketRow key={bucket.key} bucket={bucket} />
            ))}
          </View>

          {progress.unassigned.categoryIds.length > 0 && !activeDefinition?.defaultBucketKey ? (
            <View className="mt-4 rounded-xl bg-muted px-3 py-3">
              <Text className="text-sm text-card-foreground">
                {t("strategies.unassigned", {
                  count: progress.unassigned.categoryIds.length,
                })}
                {progress.unassigned.amountInCents > 0
                  ? ` · ${t("strategies.unassignedAmount", {
                      amount: format(progress.unassigned.amountInCents),
                    })}`
                  : ""}
              </Text>
              {config.canManage ? (
                <Pressable
                  className="mt-2 self-start"
                  onPress={() => router.push("/strategy/mappings" as Href)}
                  accessibilityRole="button"
                  hitSlop={8}
                >
                  <Text className="text-sm font-semibold text-brand dark:text-primary">
                    {t("strategies.assign")}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}

      <Text className="mt-4 text-xs text-muted-foreground">{t("strategies.disclaimer")}</Text>
    </CardShell>
  );
}
