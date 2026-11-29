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
