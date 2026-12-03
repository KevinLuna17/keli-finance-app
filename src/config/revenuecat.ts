import { Platform } from "react-native";

/**
 * RevenueCat public SDK keys (safe to ship in the app; the secret key only
 * lives in the backend).
 *
 * - EXPO_PUBLIC_REVENUECAT_TEST_KEY: Test Store key. Development builds only:
 *   the SDK crashes on purpose if it finds it in a release build (TestFlight,
 *   Play testing tracks and the stores included).
 * - EXPO_PUBLIC_REVENUECAT_IOS_KEY / EXPO_PUBLIC_REVENUECAT_ANDROID_KEY:
 *   platform keys for release builds (added at store submission).
 */
const KEYS = {
  test: process.env.EXPO_PUBLIC_REVENUECAT_TEST_KEY ?? "",
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? "",
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? "",
} as const;

/** The key this build must use, or null when purchases are not available. */
export function getRevenueCatApiKey(): string | null {
  if (__DEV__ && KEYS.test) {
    return KEYS.test;
  }

  const platformKey = Platform.select({ ios: KEYS.ios, android: KEYS.android }) ?? "";

  return platformKey || null;
}

/** Keli Plus entitlement identifier in RevenueCat (must match the backend). */
export const PREMIUM_ENTITLEMENT_ID = "premium";
