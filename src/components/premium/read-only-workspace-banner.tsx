import { useBackendSync } from "@/hooks/useBackendSync";
import { FontAwesome6 } from "@expo/vector-icons";
import { Href, useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

type ReadOnlyWorkspaceBannerProps = {
  className?: string;
};

/**
 * Shown while the current workspace is a shared workspace whose owner has no
 * active Keli Plus. Data stays visible; only changes are blocked.
 */
export function ReadOnlyWorkspaceBanner({ className }: ReadOnlyWorkspaceBannerProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { currentWorkspace } = useBackendSync();

  if (!currentWorkspace?.isReadOnly) {
    return null;
  }

  const isOwner = currentWorkspace.role === "owner";

  return (
    <View
      className={`flex-row rounded-2xl border border-accent/40 bg-accent/10 p-4 ${className ?? ""}`}
      accessibilityRole="summary"
    >
      <FontAwesome6 name="lock" size={16} color="#D4A72C" style={{ marginTop: 2 }} />
      <View className="ml-3 flex-1">
        <Text className="text-sm font-semibold text-foreground">
          {t("workspaces.readOnly.title")}
        </Text>
        <Text className="mt-1 text-sm text-muted-foreground">
          {isOwner
            ? t("workspaces.readOnly.ownerBody")
            : t("workspaces.readOnly.memberBody")}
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
      </View>
    </View>
  );
}
