"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { linkService } from "@/lib/links/linkService";

export function useLinks(query, enabled = true) {
  const queryKey = useMemo(() => JSON.stringify(query ?? {}), [query]);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(enabled));

  const load = useCallback(async () => {
    if (!enabled) {
      setData(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      setData(await linkService.listLinks(JSON.parse(queryKey)));
    } catch (nextError) {
      setError(nextError);
    } finally {
      setIsLoading(false);
    }
  }, [queryKey, enabled]);

  useEffect(() => {
    let isCurrent = true;
    if (!enabled) return undefined;

    linkService
      .listLinks(JSON.parse(queryKey))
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
  }, [queryKey, enabled]);

  return { data, error, isLoading, refetch: load };
}
