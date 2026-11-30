import { apiRequest, apiRequestNoContent } from "@/lib/api/client";
import {
  FinancialStrategyDefinition,
  GetToken,
  STRATEGY_ENDPOINTS,
  StrategyConfig,
  StrategyProgress,
  UpdateStrategyMappingsRequest,
} from "./strategy.types";

function withWorkspace(path: string, workspaceId: string): string {
  return `${path}?${new URLSearchParams({ workspaceId }).toString()}`;
}

export function getStrategyCatalog(
  getToken: GetToken,
): Promise<FinancialStrategyDefinition[]> {
  return apiRequest(STRATEGY_ENDPOINTS.catalog, { method: "GET", getToken });
}

export function getStrategyConfig(
  getToken: GetToken,
  workspaceId: string,
): Promise<StrategyConfig> {
  return apiRequest(withWorkspace(STRATEGY_ENDPOINTS.base, workspaceId), {
    method: "GET",
    getToken,
  });
}

export function applyStrategy(
  getToken: GetToken,
  workspaceId: string,
  strategyKey: string,
): Promise<StrategyConfig> {
  return apiRequest(withWorkspace(STRATEGY_ENDPOINTS.base, workspaceId), {
    method: "PUT",
    getToken,
    body: { strategyKey },
  });
}

export function removeStrategy(
  getToken: GetToken,
  workspaceId: string,
): Promise<void> {
  return apiRequestNoContent(withWorkspace(STRATEGY_ENDPOINTS.base, workspaceId), {
    method: "DELETE",
    getToken,
  });
}

export function updateStrategyMappings(
  getToken: GetToken,
  workspaceId: string,
  payload: UpdateStrategyMappingsRequest,
): Promise<StrategyConfig> {
  return apiRequest(withWorkspace(STRATEGY_ENDPOINTS.mappings, workspaceId), {
    method: "PUT",
    getToken,
    body: payload,
  });
}

export function getStrategyProgress(
  getToken: GetToken,
  workspaceId: string,
): Promise<StrategyProgress> {
  return apiRequest(withWorkspace(STRATEGY_ENDPOINTS.progress, workspaceId), {
    method: "GET",
    getToken,
  });
}
