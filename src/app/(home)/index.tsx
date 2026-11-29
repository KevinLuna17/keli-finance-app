import BalanceCard from "@/components/home/balance-card";
import { ReadOnlyWorkspaceBanner } from "@/components/premium/read-only-workspace-banner";
import RecentActivitySection from "@/components/home/recent-activity-section";
import { TransactionsErrorState } from "@/components/transactions/transactions-error-state";
import ScreenLayout from "@/components/ui/ScreenLayout";
import { useCategories } from "@/hooks/use-categories";
import { useHomeDashboard } from "@/hooks/use-home-dashboard";
import { useBackendSync } from "@/hooks/useBackendSync";
import { buildCategoryLookup } from "@/lib/category-display";
import { useAuth } from "@clerk/expo";
import { Href, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useRef } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

export default function HomeScreen() {
  const { t } = useTranslation();
  const { isLoaded } = useAuth();
  const router = useRouter();
  const isFirstFocus = useRef(true);
  const { currentWorkspace, backendUser, refreshBackendUser } =
    useBackendSync();
  const workspaceId = currentWorkspace?.id;
  const { dashboard, isLoading, error, refresh } =
    useHomeDashboard(workspaceId);
  const { categories } = useCategories({ workspaceId });

  const categoryLookup = useMemo(
    () => buildCategoryLookup(categories),
    [categories],
  );

  // Backend profile is the source of truth for the name; never show the raw
  // email. Falls back to a neutral greeting when no name is set.
  const displayName = backendUser?.name?.trim();

  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }

      refresh();
      void refreshBackendUser();
    }, [refresh, refreshBackendUser]),
  );

  if (!isLoaded) {
    return (
      <ScreenLayout className="items-center justify-center">
        <ActivityIndicator size="large" color="hsl(144, 16%, 37%)" />
      </ScreenLayout>
    );
  }

  if (error && !isLoading) {
    return (
      <ScreenLayout edges={["top"]} background="custom" className="flex-1">
        <TransactionsErrorState message={error} onRetry={refresh} />
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout edges={["top"]} background="custom" className="flex-1">
      <ScrollView
        className="flex-1 px-6"
        contentContainerClassName="pb-8 pt-6"
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text className="text-sm text-muted-foreground">
            {t("dashboard.greeting")}
          </Text>
          <Text className="mt-1 text-2xl font-bold text-foreground">
            {displayName || t("dashboard.greetingNoName")}
          </Text>
        </View>

        <ReadOnlyWorkspaceBanner className="mt-6" />

        <View className="mt-6">
          {isLoading ? (
            <View className="items-center justify-center rounded-3xl bg-brand py-16">
              <ActivityIndicator color="#FFFFFF" />
            </View>
          ) : (
            <BalanceCard
              label={t("dashboard.totalBalance")}
              amountInSmallestUnits={dashboard.balanceInCents}
              incomeInSmallestUnits={dashboard.totalIncomeInCents}
              expenseInSmallestUnits={dashboard.totalExpensesInCents}
            />
          )}
        </View>

        {!isLoading ? (
          <RecentActivitySection
            title={t("dashboard.recentActivity")}
            viewAllLabel={t("dashboard.seeAll")}
            transactions={dashboard.recentTransactions}
            categoryLookup={categoryLookup}
            onViewAllPress={() => router.push("/(home)/transactions" as Href)}
            onTransactionPress={
              currentWorkspace?.isReadOnly
                ? undefined
                : (transaction) =>
                    router.push(`/transaction/${transaction.id}/edit` as Href)
            }
          />
        ) : null}
      </ScrollView>
    </ScreenLayout>
  );
}
