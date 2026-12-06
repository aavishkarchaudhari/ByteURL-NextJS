"use client";

import { useCallback, useEffect, useState } from "react";
import { linkService } from "@/lib/links/linkService";

export function useLink(linkId, enabled = true) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(linkId && enabled));

  const load = useCallback(async () => {
    if (!linkId || !enabled) {
      setData(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await linkService.getLink(linkId);
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [linkId, enabled]);

  useEffect(() => {
    let isCurrent = true;
    if (!linkId || !enabled) return undefined;

    linkService
      .getLink(linkId)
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
  }, [linkId, enabled]);

  return {
    data,
    error,
    isLoading,
    loading: isLoading,
    refetch: load,
  };
}
