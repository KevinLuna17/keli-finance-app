import { WorkspaceListItem } from "@/components/profile/workspace-list-item";
import { ProfileGlassPressable } from "@/components/profile/profile-glass-card";
import { TransactionsErrorState } from "@/components/transactions/transactions-error-state";
import { useCurrentWorkspaceId, useSetCurrentWorkspaceId } from "@/hooks/use-current-workspace";
import { useBackendSync } from "@/hooks/useBackendSync";
import { hapticTabPress } from "@/lib/haptics";
import { Href, useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

type WorkspacesSectionProps = {
  onWorkspaceChanged?: () => void;
};

export function WorkspacesSection({
  onWorkspaceChanged,
}: WorkspacesSectionProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const currentWorkspaceId = useCurrentWorkspaceId();
  const setCurrentWorkspaceId = useSetCurrentWorkspaceId();
  const {
    workspaces,
    isBootstrapping,
    status,
    error,
    refreshWorkspaces,
    isPremium,
  } = useBackendSync();

  const isLoading = isBootstrapping || (status === "syncing" && workspaces.length === 0);
  const loadError = status === "error" ? error : null;

  const sortedWorkspaces = [...workspaces].sort((left, right) => {
    if (left.type === right.type) {
      return left.name.localeCompare(right.name);
    }

    return left.type === "personal" ? -1 : 1;
  });

  const handleSelect = (workspaceId: string) => {
    if (workspaceId === currentWorkspaceId) {
      return;
    }

    hapticTabPress();
    setCurrentWorkspaceId(workspaceId);
    onWorkspaceChanged?.();
  };

  return (
    <View className="mt-8">
      <Text className="text-lg font-bold text-foreground">{t("workspaces.title")}</Text>
      <Text className="mt-1 text-sm text-muted-foreground">
        {t("workspaces.subtitle")}
      </Text>

      {isLoading ? (
        <View className="mt-4 items-center py-8">
          <ActivityIndicator size="small" color="hsl(144, 16%, 37%)" />
        </View>
      ) : null}

      {loadError && workspaces.length === 0 ? (
        <View className="mt-4">
          <TransactionsErrorState
            message={loadError}
            onRetry={() => {
              void refreshWorkspaces();
            }}
          />
        </View>
      ) : null}

      {workspaces.length > 0 ? (
        <View className="mt-4 gap-3">
          {sortedWorkspaces.map((workspace) => (
            <WorkspaceListItem
              key={workspace.id}
              workspace={workspace}
              isActive={workspace.id === currentWorkspaceId}
              onSelect={() => handleSelect(workspace.id)}
              onEdit={
                workspace.type === "shared" && workspace.role === "owner"
                  ? () =>
                      router.push(
                        `/profile/workspaces/${workspace.id}/edit` as Href,
                      )
                  : undefined
              }
            />
          ))}
        </View>
      ) : null}

      {!isLoading && !loadError ? (
        <ProfileGlassPressable
          className="mt-4"
          contentClassName="h-14 flex-row items-center justify-center gap-2"
          onPress={() =>
            router.push(
              (isPremium ? "/profile/workspaces/create" : "/paywall") as Href,
            )
          }
          accessibilityRole="button"
          accessibilityLabel={t("workspaces.createWorkspaceLabel")}
        >
          <Text className="text-base font-semibold text-brand dark:text-primary">
            + {t("workspaces.createWorkspace")}
          </Text>
          {!isPremium ? (
            <View className="rounded-full bg-accent/20 px-2 py-0.5">
              <Text className="text-xs font-bold text-foreground">
                {t("premium.badge")}
              </Text>
            </View>
          ) : null}
        </ProfileGlassPressable>
      ) : null}
    </View>
  );
}
