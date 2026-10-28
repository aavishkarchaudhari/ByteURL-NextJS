"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { linkService } from "@/lib/links/linkService";

export function useLinks(workspaceId, query) {
  const queryKey = useMemo(() => JSON.stringify(query ?? {}), [query]);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(workspaceId));

  const load = useCallback(async () => {
    if (!workspaceId) {
      setData(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      setData(await linkService.listLinks(workspaceId, JSON.parse(queryKey)));
    } catch (nextError) {
      setError(nextError);
    } finally {
      setIsLoading(false);
    }
  }, [queryKey, workspaceId]);

  useEffect(() => {
    let isCurrent = true;
    if (!workspaceId) return undefined;

    linkService
      .listLinks(workspaceId, JSON.parse(queryKey))
      .then((nextData) => {
        if (isCurrent) setData(nextData);
      })
      .catch((nextError) => {
        if (isCurrent) setError(nextError);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [queryKey, workspaceId]);

  return { data, error, isLoading, refetch: load };
}
