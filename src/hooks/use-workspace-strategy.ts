import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ApiError } from "@/lib/api/client";
import {
  applyStrategy,
  getStrategyCatalog,
  getStrategyConfig,
  getStrategyProgress,
  removeStrategy,
  updateStrategyMappings,
} from "@/services/strategies/strategy.service";
import {
  FinancialStrategyDefinition,
  STRATEGY_ERROR_CODES,
  StrategyConfig,
  StrategyProgress,
  UpdateStrategyMappingsRequest,
} from "@/services/strategies/strategy.types";
import { useAuth } from "@clerk/expo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * Strategy configuration, catalog and current-month progress of a workspace.
 * Progress is computed by the backend; the app only displays it.
 */
export function useWorkspaceStrategy(workspaceId: string | undefined) {
  const { getToken } = useAuth();
  const getTokenRef = useRef(getToken);
  useEffect(() => {
    getTokenRef.current = getToken;
  });

  const [catalog, setCatalog] = useState<FinancialStrategyDefinition[]>([]);
  const [config, setConfig] = useState<StrategyConfig | null>(null);
  const [progress, setProgress] = useState<StrategyProgress | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(workspaceId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tokenGetter = useCallback(() => getTokenRef.current(), []);

  const loadProgress = useCallback(
    async (nextConfig: StrategyConfig) => {
      if (!workspaceId || !nextConfig.isAvailable || !nextConfig.strategy) {
        setProgress(null);
        return;
      }

      try {
        setProgress(await getStrategyProgress(tokenGetter, workspaceId));
      } catch (progressError) {
        if (
          progressError instanceof ApiError &&
          progressError.code === STRATEGY_ERROR_CODES.notFound
        ) {
          setProgress(null);
          return;
        }

        throw progressError;
      }
    },
    [tokenGetter, workspaceId],
  );

  const refresh = useCallback(async () => {
    if (!workspaceId) {
      setConfig(null);
      setProgress(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [nextCatalog, nextConfig] = await Promise.all([
        getStrategyCatalog(tokenGetter),
        getStrategyConfig(tokenGetter, workspaceId),
      ]);

      setCatalog(nextCatalog);
      setConfig(nextConfig);
      await loadProgress(nextConfig);
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "strategies.errors.load"));
    } finally {
      setIsLoading(false);
    }
  }, [loadProgress, tokenGetter, workspaceId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional data fetch on mount
    void refresh();
  }, [refresh]);

  /** Runs a change and reloads the progress. Returns false on failure. */
  const runChange = useCallback(
    async (change: () => Promise<StrategyConfig | null>): Promise<boolean> => {
      setIsSaving(true);
      setError(null);

      try {
        const nextConfig = await change();

        if (nextConfig) {
          setConfig(nextConfig);
          await loadProgress(nextConfig);
        } else {
          setConfig((current) => (current ? { ...current, strategy: null } : current));
          setProgress(null);
        }

        return true;
      } catch (changeError) {
        setError(getApiErrorMessage(changeError, "strategies.errors.save"));
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [loadProgress],
  );

  const apply = useCallback(
    (strategyKey: string) =>
      runChange(() => applyStrategy(tokenGetter, workspaceId!, strategyKey)),
    [runChange, tokenGetter, workspaceId],
  );

  const remove = useCallback(
    () =>
      runChange(async () => {
        await removeStrategy(tokenGetter, workspaceId!);
        return null;
      }),
    [runChange, tokenGetter, workspaceId],
  );

  const saveMappings = useCallback(
    (payload: UpdateStrategyMappingsRequest) =>
      runChange(() => updateStrategyMappings(tokenGetter, workspaceId!, payload)),
    [runChange, tokenGetter, workspaceId],
  );

  const activeDefinition = useMemo(
    () =>
      catalog.find((strategy) => strategy.key === config?.strategy?.strategyKey) ??
      null,
    [catalog, config],
  );

  return {
    catalog,
    config,
    progress,
    activeDefinition,
    isLoading,
    isSaving,
    error,
    refresh,
    apply,
    remove,
    saveMappings,
  };
}
