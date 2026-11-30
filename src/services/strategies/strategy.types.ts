import type { GetToken } from "@/services/workspaces/workspace.types";

export type StrategyBucketKind = "expenses" | "savings";

/** Served by the backend (single source of truth). Names use translation keys. */
export type StrategyBucketDefinition = {
  key: string;
  targetPercent: number;
  kind: StrategyBucketKind;
};

export type FinancialStrategyDefinition = {
  key: string;
  buckets: StrategyBucketDefinition[];
  /** Bucket for unmapped categories (only strategies with one expense bucket). */
  defaultBucketKey: string | null;
};

export type StrategyMapping = {
  categoryId: string;
  bucketKey: string;
};

export type StrategyConfig = {
  isAvailable: boolean;
  canManage: boolean;
  strategy: { strategyKey: string; mappings: StrategyMapping[] } | null;
};

export type StrategyBucketStatus = "on_track" | "over" | "under" | "no_income";

export type StrategyBucketProgress = {
  key: string;
  kind: StrategyBucketKind;
  targetPercent: number;
  amountInCents: number;
  actualPercent: number | null;
  status: StrategyBucketStatus;
};

export type StrategyProgress = {
  strategyKey: string;
  period: { year: number; month: number };
  incomeInCents: number;
  expensesInCents: number;
  buckets: StrategyBucketProgress[];
  unassigned: {
    amountInCents: number;
    actualPercent: number | null;
    categoryIds: string[];
  };
};

export type UpdateStrategyMappingsRequest = {
  mappings: { categoryId: string; bucketKey: string | null }[];
};

export const STRATEGY_ENDPOINTS = {
  base: "/strategies",
  catalog: "/strategies/catalog",
  mappings: "/strategies/mappings",
  progress: "/strategies/progress",
} as const;

export const STRATEGY_ERROR_CODES = {
  notFound: "STRATEGY_NOT_FOUND",
} as const;

export type { GetToken };
