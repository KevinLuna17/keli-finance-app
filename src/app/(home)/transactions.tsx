import { ReadOnlyWorkspaceBanner } from "@/components/premium/read-only-workspace-banner";
import { TransactionsList } from "@/components/transactions/transactions-list";
import ScreenLayout from "@/components/ui/ScreenLayout";
import { useCategories } from "@/hooks/use-categories";
import { useTransactionsList } from "@/hooks/use-transactions-list";
import { useBackendSync } from "@/hooks/useBackendSync";
import { buildCategoryLookup } from "@/lib/category-display";
import { Href, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useRef } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

export default function TransactionsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const isFirstFocus = useRef(true);
  const { currentWorkspace } = useBackendSync();
  const workspaceId = currentWorkspace?.id;
  const isReadOnly = currentWorkspace?.isReadOnly ?? false;
  const {
    rows,
    error,
    refresh,
    loadMore,
    retry,
    isInitialLoading,
    isRefreshing,
    isLoadingMore,
    isEmpty,
    hasError,
  } = useTransactionsList({ workspaceId });
  const { categories } = useCategories({ workspaceId });

  const categoryLookup = useMemo(
    () => buildCategoryLookup(categories),
    [categories],
  );

  const handleAddPress = useCallback(() => {
    router.push("/transaction/new" as Href);
  }, [router]);

  const handleTransactionPress = useCallback(
    (transactionId: string) => {
      router.push(`/transaction/${transactionId}/edit` as Href);
    },
    [router],
  );

  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }

      refresh();
    }, [refresh]),
  );

  return (
    <ScreenLayout edges={["top"]} background="custom" className="flex-1">
      <View className="flex-row items-center justify-between px-6 pb-4 pt-6">
        <Text className="text-2xl font-bold text-foreground">{t("transactions")}</Text>
        {!isReadOnly ? (
          <Pressable
            className="rounded-full bg-brand px-4 py-2"
            onPress={handleAddPress}
            accessibilityRole="button"
            accessibilityLabel={t("transactionsList.addTransaction")}
          >
            <Text className="text-sm font-semibold text-brand-foreground">{t("transactionsList.add")}</Text>
          </Pressable>
        ) : null}
      </View>

      <ReadOnlyWorkspaceBanner className="mx-6 mb-4" />

      <TransactionsList
        rows={rows}
        categoryLookup={categoryLookup}
        isInitialLoading={isInitialLoading}
        isRefreshing={isRefreshing}
        isLoadingMore={isLoadingMore}
        isEmpty={isEmpty}
        hasError={hasError}
        errorMessage={error}
        onRefresh={refresh}
        onLoadMore={loadMore}
        onRetry={retry}
        onAddPress={isReadOnly ? undefined : handleAddPress}
        onTransactionPress={
          isReadOnly
            ? undefined
            : (transaction) => handleTransactionPress(transaction.id)
        }
      />
    </ScreenLayout>
  );
}
