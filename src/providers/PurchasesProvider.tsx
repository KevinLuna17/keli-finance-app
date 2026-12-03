import {
  configurePurchases,
  identifyPurchasesUser,
  isPurchasesAvailable,
  resetPurchasesUser,
} from "@/lib/purchases";
import { useAuth } from "@clerk/expo";
import React, { useEffect } from "react";

// Configure once, at app start.
configurePurchases();

/**
 * Keeps the RevenueCat customer in sync with the Clerk session:
 * Purchases.logIn(clerkUserId) after sign in, Purchases.logOut() after sign out.
 */
export function PurchasesProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isPurchasesAvailable()) {
      return;
    }

    const sync = isSignedIn && userId ? identifyPurchasesUser(userId) : resetPurchasesUser();

    sync.catch((error: unknown) => {
      if (__DEV__) {
        console.warn("[Purchases] identity sync failed:", error);
      }
    });
  }, [isLoaded, isSignedIn, userId]);

  return <>{children}</>;
}
