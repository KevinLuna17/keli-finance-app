import { apiRequest } from "@/lib/api/client";
import {
  GetToken,
  SUBSCRIPTION_ENDPOINTS,
  SubscriptionStatus,
} from "./subscription.types";

export function getMySubscription(getToken: GetToken): Promise<SubscriptionStatus> {
  return apiRequest<SubscriptionStatus>(SUBSCRIPTION_ENDPOINTS.me, {
    method: "GET",
    getToken,
  });
}

/** Asks the backend to re-read the user's state from RevenueCat (after a purchase or restore). */
export function syncMySubscription(getToken: GetToken): Promise<SubscriptionStatus> {
  return apiRequest<SubscriptionStatus>(SUBSCRIPTION_ENDPOINTS.sync, {
    method: "POST",
    getToken,
  });
}
