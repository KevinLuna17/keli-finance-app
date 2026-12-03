import { getRevenueCatApiKey } from "@/config/revenuecat";
import Purchases, { LOG_LEVEL } from "react-native-purchases";

let isConfigured = false;

/**
 * Configures the RevenueCat SDK once per app launch. Returns false when this
 * build has no key (purchases are then shown as unavailable).
 */
export function configurePurchases(): boolean {
  if (isConfigured) {
    return true;
  }

  const apiKey = getRevenueCatApiKey();

  if (!apiKey) {
    if (__DEV__) {
      console.warn(
        "RevenueCat key is missing. Add EXPO_PUBLIC_REVENUECAT_TEST_KEY to .env to test purchases.",
      );
    }
    return false;
  }

  if (__DEV__) {
    void Purchases.setLogLevel(LOG_LEVEL.WARN);
  }

  Purchases.configure({ apiKey });
  isConfigured = true;

  return true;
}

export function isPurchasesAvailable(): boolean {
  return isConfigured;
}

/**
 * Makes sure purchases are attributed to the Clerk user. The backend matches
 * RevenueCat customers by this id, so an anonymous purchase could not be
 * linked to the account. Safe to call repeatedly.
 */
export async function identifyPurchasesUser(userId: string): Promise<void> {
  await Purchases.logIn(userId);
}

/** Back to an anonymous RevenueCat user after sign out. */
export async function resetPurchasesUser(): Promise<void> {
  if (!(await Purchases.isAnonymous())) {
    await Purchases.logOut();
  }
}
