import { getModalStackScreenOptions } from "@/lib/modal-screen-options";
import { Stack, useTheme } from "expo-router";
import { useTranslation } from "react-i18next";

export default function StrategyLayout() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack screenOptions={getModalStackScreenOptions(colors, t("back"))}>
      <Stack.Screen name="index" options={{ title: t("strategies.title") }} />
      <Stack.Screen name="mappings" options={{ title: t("strategies.mappingsTitle") }} />
    </Stack>
  );
}
