import ScreenLayout from "@/components/ui/ScreenLayout";
import { LegalLinksText } from "@/components/ui/legal-links-text";
import { useBackendSync } from "@/hooks/useBackendSync";
import { FontAwesome6 } from "@expo/vector-icons";
import React, { type ComponentProps } from "react";
import { ScrollView, Text, View } from "react-native";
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

/**
 * Keli Plus paywall. Plans, purchase and "Restore purchases" are added with
 * RevenueCat (sprint 2, block 2); until then it explains the plan.
 */
export function PaywallScreen() {
  const { t } = useTranslation();
  const { isPremium } = useBackendSync();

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
          <Text className="text-sm text-muted-foreground">
            {t("premium.alwaysFree")}
          </Text>
        </View>
      </ScrollView>

      <View className="bg-card px-6 pb-6 pt-4">
        {isPremium ? (
          <View className="items-center rounded-2xl bg-brand/15 py-4">
            <Text className="text-base font-semibold text-card-foreground">
              {t("premium.active")}
            </Text>
          </View>
        ) : (
          <>
            <View
              className="items-center rounded-2xl bg-muted py-4"
              accessibilityState={{ disabled: true }}
            >
              <Text className="text-base font-semibold text-muted-foreground">
                {t("premium.comingSoon")}
              </Text>
            </View>
            <Text className="mt-2 text-center text-xs text-muted-foreground">
              {t("premium.comingSoonHint")}
            </Text>
          </>
        )}

        <LegalLinksText
          i18nKey="premium.legal"
          className="mt-4 text-center text-xs text-muted-foreground"
        />
      </View>
    </ScreenLayout>
  );
}
