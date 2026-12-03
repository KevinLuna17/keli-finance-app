import { useBackendSync } from "@/hooks/useBackendSync";
import {
  identifyPurchasesUser,
  isPurchasesAvailable,
} from "@/lib/purchases";
import { syncMySubscription } from "@/services/subscriptions/subscription.service";
import { useAuth } from "@clerk/expo";
import { useCallback, useEffect, useRef, useState } from "react";
import { Linking } from "react-native";
import Purchases, {
  PACKAGE_TYPE,
  type PurchasesPackage,
} from "react-native-purchases";

export type KeliPlusPlans = {
  monthly: PurchasesPackage | null;
  annual: PurchasesPackage | null;
};

type LoadState = "loading" | "ready" | "unavailable" | "error";

export type PurchaseOutcome = "activated" | "pending" | "cancelled" | "failed";
export type RestoreOutcome = "restored" | "nothing" | "failed";

function isUserCancelled(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "userCancelled" in error &&
    error.userCancelled === true
  );
}

/**
 * Keli Plus purchase flow. Prices and plans come from RevenueCat (the stores);
 * premium access is always confirmed by the backend, never by the device.
 */
export function useKeliPlusPurchase() {
  const { getToken, userId } = useAuth();
  const getTokenRef = useRef(getToken);
  useEffect(() => {
    getTokenRef.current = getToken;
  });
  const { refreshSubscription, refreshWorkspaces } = useBackendSync();

  const [plans, setPlans] = useState<KeliPlusPlans>({ monthly: null, annual: null });
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const loadPlans = useCallback(async () => {
    if (!isPurchasesAvailable()) {
      setLoadState("unavailable");
      return;
    }

    setLoadState("loading");

    try {
      const offerings = await Purchases.getOfferings();
      const packages = offerings.current?.availablePackages ?? [];
      const monthly = packages.find((pkg) => pkg.packageType === PACKAGE_TYPE.MONTHLY) ?? null;
      const annual = packages.find((pkg) => pkg.packageType === PACKAGE_TYPE.ANNUAL) ?? null;

      setPlans({ monthly, annual });
      setLoadState(monthly || annual ? "ready" : "unavailable");
    } catch (error) {
      if (__DEV__) {
        console.warn("[Purchases] getOfferings failed:", error);
      }
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional data fetch on mount
    void loadPlans();
  }, [loadPlans]);

  /** Asks the backend for the confirmed status and refreshes the app state. */
  const confirmWithBackend = useCallback(async (): Promise<boolean | null> => {
    try {
      const status = await syncMySubscription(() => getTokenRef.current());
      await Promise.all([refreshSubscription(), refreshWorkspaces()]);
      return status.isPremium;
    } catch (error) {
      if (__DEV__) {
        console.warn("[Purchases] backend sync failed:", error);
      }
      // The store purchase is safe; the webhook will activate it shortly.
      return null;
    }
  }, [refreshSubscription, refreshWorkspaces]);

  const purchase = useCallback(
    async (pkg: PurchasesPackage): Promise<PurchaseOutcome> => {
      if (!userId) {
        return "failed";
      }

      setIsPurchasing(true);

      try {
        await identifyPurchasesUser(userId);
        await Purchases.purchasePackage(pkg);
      } catch (error) {
        setIsPurchasing(false);

        if (isUserCancelled(error)) {
          return "cancelled";
        }

        if (__DEV__) {
          console.warn("[Purchases] purchase failed:", error);
        }
        return "failed";
      }

      const isPremium = await confirmWithBackend();
      setIsPurchasing(false);

      return isPremium ? "activated" : "pending";
    },
    [confirmWithBackend, userId],
  );

  /** Only from an explicit user action (it can show the store sign-in). */
  const restore = useCallback(async (): Promise<RestoreOutcome> => {
    if (!userId) {
      return "failed";
    }

    setIsRestoring(true);

    try {
      await identifyPurchasesUser(userId);
      await Purchases.restorePurchases();
    } catch (error) {
      setIsRestoring(false);
      if (__DEV__) {
        console.warn("[Purchases] restore failed:", error);
      }
      return "failed";
    }

    const isPremium = await confirmWithBackend();
    setIsRestoring(false);

    if (isPremium === null) {
      return "failed";
    }

    return isPremium ? "restored" : "nothing";
  }, [confirmWithBackend, userId]);

  /** Opens the store's subscription management (cancel, change plan). */
  const manageSubscription = useCallback(async () => {
    try {
      await Purchases.showManageSubscriptions();
    } catch {
      const info = await Purchases.getCustomerInfo().catch(() => null);

      if (info?.managementURL) {
        await Linking.openURL(info.managementURL);
      }
    }
  }, []);

  return {
    plans,
    loadState,
    isAvailable: isPurchasesAvailable(),
    isPurchasing,
    isRestoring,
    reloadPlans: loadPlans,
    purchase,
    restore,
    manageSubscription,
  };
}
