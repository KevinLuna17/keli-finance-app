import { PlanOption } from "@/components/premium/plan-option";
import ScreenLayout from "@/components/ui/ScreenLayout";
import { LegalLinksText } from "@/components/ui/legal-links-text";
import { useKeliPlusPurchase } from "@/hooks/use-keli-plus-purchase";
import { useBackendSync } from "@/hooks/useBackendSync";
import { hapticSelection } from "@/lib/haptics";
import { FontAwesome6 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { type ComponentProps, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
import { useTranslation } from "react-i18next";

type Benefit = {
  icon: ComponentProps<typeof FontAwesome6>["name"];
  titleKey: string;
  bodyKey: string;
};

const BENEFITS: Benefit[] = [
  {
    icon: "people-roof",
    titleKey: "premium.benefits.sharedTitle",
    bodyKey: "premium.benefits.sharedBody",
  },
  {
    icon: "envelope-open-text",
    titleKey: "premium.benefits.inviteTitle",
    bodyKey: "premium.benefits.inviteBody",
  },
  {
    icon: "chart-pie",
    titleKey: "premium.benefits.strategiesTitle",
    bodyKey: "premium.benefits.strategiesBody",
  },
];

/** Free trial offered by the store for this product, if any. */
function freeTrialOf(pkg: PurchasesPackage) {
  const intro = pkg.product.introPrice;
  return intro && intro.price === 0 ? intro : null;
}

/**
 * Keli Plus paywall: price, billing period, auto-renewal notice, restore
 * purchases and legal links (required by the App Store and Google Play).
 */
export function PaywallScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { isPremium, subscription } = useBackendSync();
  const {
    plans,
    loadState,
    isPurchasing,
    isRestoring,
    reloadPlans,
    purchase,
    restore,
    manageSubscription,
  } = useKeliPlusPurchase();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [noticeKey, setNoticeKey] = useState<string | null>(null);

  const { monthly, annual } = plans;
  const selected =
    [annual, monthly].find((pkg) => pkg?.identifier === selectedId) ?? annual ?? monthly;
  const isBusy = isPurchasing || isRestoring;

  const savingsPercent =
    monthly && annual && monthly.product.price > 0
      ? Math.round((1 - annual.product.price / (monthly.product.price * 12)) * 100)
      : 0;

  const trialLabel = (pkg: PurchasesPackage): string | null => {
    const trial = freeTrialOf(pkg);

    if (!trial) {
      return null;
    }

    return t("premium.plans.freeTrial", {
      count: trial.periodNumberOfUnits,
      unit: t(`premium.periodUnits.${trial.periodUnit}`, {
        count: trial.periodNumberOfUnits,
        defaultValue: trial.periodUnit.toLowerCase(),
      }),
    });
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(i18n.language, { dateStyle: "long" }).format(new Date(iso));

  const handlePurchase = async () => {
    if (!selected) {
      return;
    }

    setErrorKey(null);
    setNoticeKey(null);

    const outcome = await purchase(selected);

    if (outcome === "activated") {
      Alert.alert(t("premium.success.title"), t("premium.success.body"), [
        { text: t("premium.success.action"), onPress: () => router.back() },
      ]);
    } else if (outcome === "pending") {
      Alert.alert(t("premium.pending.title"), t("premium.pending.body"), [
        { text: t("premium.success.action"), onPress: () => router.back() },
      ]);
    } else if (outcome === "failed") {
      setErrorKey("premium.errors.purchase");
    }
  };

  const handleRestore = async () => {
    setErrorKey(null);
    setNoticeKey(null);

    const outcome = await restore();

    if (outcome === "restored") {
      Alert.alert(t("premium.restored.title"), t("premium.restored.body"), [
        { text: t("premium.success.action"), onPress: () => router.back() },
      ]);
    } else if (outcome === "nothing") {
      setNoticeKey("premium.restoreNothing");
    } else {
      setErrorKey("premium.errors.restore");
    }
  };

  const renderPlans = () => {
    if (isPremium) {
      return null;
    }

    if (loadState === "loading") {
      return (
        <View className="mb-4 items-center py-4">
          <ActivityIndicator color="hsl(144, 16%, 37%)" />
        </View>
      );
    }

    if (loadState !== "ready") {
      return (
        <View className="mb-4 rounded-2xl bg-muted px-4 py-4">
          <Text className="text-sm text-muted-foreground">
            {loadState === "error" ? t("premium.errors.loadPlans") : t("premium.unavailable")}
          </Text>
          {loadState === "error" ? (
            <Pressable
              className="mt-2 self-start"
              onPress={() => void reloadPlans()}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text className="text-sm font-semibold text-brand dark:text-primary">
                {t("workspaces.retry")}
              </Text>
            </Pressable>
          ) : null}
        </View>
      );
    }

    return (
      <View className="mb-4 gap-3">
        {annual ? (
          <PlanOption
            title={t("premium.plans.annual")}
            price={`${annual.product.priceString}${t("premium.plans.perYear")}`}
            detail={
              [
                trialLabel(annual),
                annual.product.pricePerMonthString
                  ? t("premium.plans.annualPerMonth", {
                      price: annual.product.pricePerMonthString,
                    })
                  : null,
              ]
                .filter(Boolean)
                .join(" · ") || null
            }
            badge={
              savingsPercent > 0
                ? t("premium.plans.save", { percent: savingsPercent })
                : t("premium.plans.bestValue")
            }
            selected={selected?.identifier === annual.identifier}
            disabled={isBusy}
            onPress={() => {
              hapticSelection();
              setSelectedId(annual.identifier);
            }}
          />
        ) : null}
        {monthly ? (
          <PlanOption
            title={t("premium.plans.monthly")}
            price={`${monthly.product.priceString}${t("premium.plans.perMonth")}`}
            detail={trialLabel(monthly)}
            selected={selected?.identifier === monthly.identifier}
            disabled={isBusy}
            onPress={() => {
              hapticSelection();
              setSelectedId(monthly.identifier);
            }}
          />
        ) : null}
      </View>
    );
  };

  const renderFooter = () => {
    if (isPremium) {
      return (
        <>
          <View className="items-center rounded-2xl bg-brand/15 px-4 py-4">
            <Text className="text-base font-semibold text-card-foreground">
              {t("premium.active")}
            </Text>
            {subscription.expiresAt ? (
              <Text className="mt-1 text-sm text-muted-foreground">
                {subscription.willRenew
                  ? t("premium.renewsOn", { date: formatDate(subscription.expiresAt) })
                  : t("premium.activeUntil", { date: formatDate(subscription.expiresAt) })}
              </Text>
            ) : null}
          </View>
          <Pressable
            className="mt-3 items-center rounded-2xl border border-border py-4"
            onPress={() => void manageSubscription()}
            accessibilityRole="button"
          >
            <Text className="text-base font-semibold text-card-foreground">
              {t("premium.manage")}
            </Text>
          </Pressable>
        </>
      );
    }

    const canPurchase = loadState === "ready" && Boolean(selected) && !isBusy;

    return (
      <>
        {errorKey ? (
          <Text className="mb-3 text-center text-sm text-destructive">{t(errorKey)}</Text>
        ) : null}
        {noticeKey ? (
          <Text className="mb-3 text-center text-sm text-muted-foreground">{t(noticeKey)}</Text>
        ) : null}

        <Pressable
          className={`items-center rounded-2xl py-4 ${canPurchase ? "bg-brand" : "bg-muted"}`}
          onPress={() => void handlePurchase()}
          disabled={!canPurchase}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canPurchase }}
        >
          {isPurchasing ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text
              className={`text-base font-semibold ${
                canPurchase ? "text-brand-foreground" : "text-muted-foreground"
              }`}
            >
              {selected && freeTrialOf(selected)
                ? t("premium.startTrial")
                : t("premium.subscribe")}
            </Text>
          )}
        </Pressable>

        {selected ? (
          <Text className="mt-2 text-center text-xs text-muted-foreground">
            {t(
              selected.identifier === annual?.identifier
                ? "premium.autoRenewYearly"
                : "premium.autoRenewMonthly",
            )}
          </Text>
        ) : null}

        <Pressable
          className="mt-3 items-center py-1"
          onPress={() => void handleRestore()}
          disabled={isBusy || loadState === "unavailable"}
          accessibilityRole="button"
          hitSlop={8}
        >
          {isRestoring ? (
            <ActivityIndicator color="hsl(144, 16%, 37%)" />
          ) : (
            <Text className="text-sm font-semibold text-brand dark:text-primary">
              {t("premium.restore")}
            </Text>
          )}
        </Pressable>
      </>
    );
  };

  return (
    <ScreenLayout background="modal" edges={["bottom"]} className="flex-1">
      <ScrollView
        className="flex-1 px-6"
        contentContainerClassName="pb-8 pt-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center">
          <View className="size-16 items-center justify-center rounded-full bg-brand/15">
            <FontAwesome6 name="crown" size={26} color="#D4A72C" />
          </View>
          <Text className="mt-4 text-center text-3xl font-bold text-card-foreground">
            {t("premium.title")}
          </Text>
          <Text className="mt-2 text-center text-base text-muted-foreground">
            {t("premium.subtitle")}
          </Text>
        </View>

        <View className="mt-8 gap-4">
          {BENEFITS.map((benefit) => (
            <View key={benefit.titleKey} className="flex-row">
              <View className="size-10 items-center justify-center rounded-full bg-muted">
                <FontAwesome6 name={benefit.icon} size={16} color="#508A67" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-base font-semibold text-card-foreground">
                  {t(benefit.titleKey)}
                </Text>
                <Text className="mt-0.5 text-sm text-muted-foreground">
                  {t(benefit.bodyKey)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View className="mt-8 rounded-2xl bg-muted px-4 py-4">
          <Text className="text-sm text-muted-foreground">{t("premium.alwaysFree")}</Text>
        </View>
      </ScrollView>

      {/* Plans sit next to the purchase button so both options are always visible. */}
      <View className="bg-card px-6 pb-6 pt-4">
        {renderPlans()}
        {renderFooter()}
        <LegalLinksText
          i18nKey="premium.legal"
          className="mt-4 text-center text-xs text-muted-foreground"
        />
      </View>
    </ScreenLayout>
  );
}
