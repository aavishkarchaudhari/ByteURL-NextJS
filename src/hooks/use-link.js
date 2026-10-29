"use client";

import { useCallback, useEffect, useState } from "react";
import { linkService } from "@/lib/links/linkService";

export function useLink(workspaceId, linkId) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(workspaceId && linkId));

  const load = useCallback(async () => {
    if (!workspaceId || !linkId) {
      setData(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await linkService.getLink(workspaceId, linkId);
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId, linkId]);

  useEffect(() => {
    let isCurrent = true;
    if (!workspaceId || !linkId) return undefined;

    linkService
      .getLink(workspaceId, linkId)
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
  }, [workspaceId, linkId]);

  return {
    data,
    error,
    isLoading,
    loading: isLoading,
    refetch: load,
  };
}
