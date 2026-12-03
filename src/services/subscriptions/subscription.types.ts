import type { GetToken } from "@/services/workspaces/workspace.types";

/** Premium status computed by the backend. Never derived on the client. */
export type SubscriptionStatus = {
  isPremium: boolean;
  expiresAt: string | null;
  willRenew: boolean;
};

export const SUBSCRIPTION_ENDPOINTS = {
  me: "/subscriptions/me",
  sync: "/subscriptions/sync",
} as const;

export const FREE_SUBSCRIPTION_STATUS: SubscriptionStatus = {
  isPremium: false,
  expiresAt: null,
  willRenew: false,
};

export type { GetToken };
