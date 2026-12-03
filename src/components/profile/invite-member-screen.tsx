import { AuthFieldError } from "@/components/auth/AuthFieldError";
import { TextField, TextFieldIconSlot } from "@/components/ui/TextField";
import { useInviteMemberForm } from "@/hooks/use-invite-member-form";
import { getInputIconColor } from "@/lib/input-styles";
import ScreenLayout from "@/components/ui/ScreenLayout";
import { FontAwesome6 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller } from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";

type InviteMemberScreenProps = {
  workspaceId: string;
  workspaceName: string;
  /** Shown right after creating the workspace: inviting is optional. */
  isAfterCreate?: boolean;
};

export function InviteMemberScreen({
  workspaceId,
  workspaceName,
  isAfterCreate = false,
}: InviteMemberScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);

  // Stay on the screen after each invitation so several people can be invited.
  const { form, onSubmit, submitError, isSubmitting, isSubmitDisabled } =
    useInviteMemberForm({
      workspaceId,
      onSuccess: (invitedEmail) =>
        setInvitedEmails((current) => [...current, invitedEmail]),
    });
  const finishLabel =
    invitedEmails.length > 0
      ? t("invitations.done")
      : isAfterCreate
        ? t("invitations.notNow")
        : null;

  return (
    <ScreenLayout edges={["bottom"]} background="modal" className="flex-1">
      <ScrollView
        className="flex-1 px-6"
        contentContainerClassName="pb-8 pt-4"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {isAfterCreate ? (
          <View className="mb-4 flex-row items-start rounded-2xl bg-brand/10 p-4">
            <FontAwesome6 name="circle-check" size={18} color="#508A67" />
            <View className="ml-3 flex-1">
              <Text className="text-base font-semibold text-foreground">
                {t("invitations.afterCreateTitle", { name: workspaceName })}
              </Text>
              <Text className="mt-1 text-sm text-muted-foreground">
                {t("invitations.afterCreateBody")}
              </Text>
            </View>
          </View>
        ) : null}

        <Text className="text-base text-muted-foreground">
          {t("invitations.inviteIntro")}{" "}
          <Text className="font-semibold text-foreground">{workspaceName}</Text>
          {t("invitations.inviteNote")}
        </Text>

        {invitedEmails.length > 0 ? (
          <View className="mt-4 gap-2">
            {invitedEmails.map((email) => (
              <View key={email} className="flex-row items-center">
                <FontAwesome6 name="circle-check" size={14} color="#508A67" />
                <Text className="ml-2 flex-1 text-sm text-foreground">
                  {t("invitations.sentTo", { email })}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {submitError ? (
          <View className="mb-4 mt-4">
            <AuthFieldError message={submitError} />
          </View>
        ) : null}

        <View className={submitError ? "mt-2" : "mt-4"}>
          <Text className="mb-2 text-sm font-medium text-foreground">
            {t("invitations.emailLabel")}
          </Text>
          <Controller
            control={form.control}
            name="email"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isSubmitting}
                placeholder={t("invitations.emailPlaceholder")}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={
              form.formState.errors.email?.message
                ? t(form.formState.errors.email.message)
                : undefined
            }
                renderLeftSlot={(state) => (
                  <TextFieldIconSlot>
                    <FontAwesome6
                      name="envelope"
                      size={16}
                      color={getInputIconColor(state)}
                    />
                  </TextFieldIconSlot>
                )}
              />
            )}
          />
          <Text className="-mt-1 text-xs text-muted-foreground">
            {t("invitations.emailHint")}
          </Text>
        </View>
      </ScrollView>

      <View className="bg-card px-6 pb-6 pt-4">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSubmitDisabled }}
          disabled={isSubmitDisabled}
          onPress={() => onSubmit()}
          className={`items-center rounded-2xl py-4 ${
            isSubmitDisabled ? "bg-muted" : "bg-brand"
          }`}
        >
          {isSubmitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text
              className={`text-base font-semibold ${
                isSubmitDisabled
                  ? "text-muted-foreground"
                  : "text-brand-foreground"
              }`}
            >
              {invitedEmails.length > 0
                ? t("invitations.inviteAnother")
                : t("invitations.sendInvitation")}
            </Text>
          )}
        </Pressable>

        {finishLabel ? (
          <Pressable
            className="mt-3 items-center py-2"
            onPress={() => router.back()}
            disabled={isSubmitting}
            accessibilityRole="button"
          >
            <Text className="text-base font-semibold text-muted-foreground">
              {finishLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </ScreenLayout>
  );
}
