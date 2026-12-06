"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { RefreshCw, AlertCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { linkService } from "@/lib/links/linkService";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { Skeleton } from "@/components/ui/skeleton";

export function OverviewUsage() {
  const [used, setUsed] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const limit = siteConfig.linkRules.maxPerUser ?? 500;

  const fetchUsage = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await linkService.listLinks({
        page: 1,
        pageSize: 1,
      });
      const count = response?.totalCount ?? response?.items?.length ?? 0;
      setUsed(count);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    linkService
      .listLinks({ page: 1, pageSize: 1 })
      .then((response) => {
        if (!isCurrent) return;
        const count = response?.totalCount ?? response?.items?.length ?? 0;
        setUsed(count);
      })
      .catch((err) => {
        if (isCurrent) setError(err);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const percentage = Math.min(100, Math.round((used / limit) * 100));
  const isNearLimit = percentage >= 80;

  return (
    <div
      className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm flex flex-col justify-between"
      aria-label={`${used} of ${limit} links used`}
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Link usage
          </h2>
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground border border-border/60">
            Free account
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          Total active and disabled links saved under your account.
        </p>

        {isLoading ? (
          <div
            className="mt-6 space-y-3"
            aria-busy="true"
            aria-label="Loading link quota usage"
          >
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-xs text-foreground"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                aria-hidden="true"
                size={16}
                className="text-destructive shrink-0 mt-0.5"
              />
              <div className="flex-1">
                <p className="font-semibold text-destructive">
                  Failed to load usage
                </p>
                <p className="mt-1 text-muted-foreground">
                  {getErrorMessage(error)}
                </p>
                {error.correlationId && (
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    Reference ID: {error.correlationId}
                  </p>
                )}
                <button
                  type="button"
                  onClick={fetchUsage}
                  className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <RefreshCw aria-hidden="true" size={12} strokeWidth={1.5} />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="mt-6 flex items-baseline justify-between text-sm">
              <span className="font-sans text-xs text-muted-foreground">
                Used capacity
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                {used} of {limit} links
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  ({percentage}%)
                </span>
              </span>
            </div>

            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-secondary/80 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  isNearLimit ? "bg-amber" : "bg-olive"
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Manage or clean up existing links anytime.
        </span>
        <Link
          href={siteConfig.routes.links}
          className="text-xs font-medium text-olive hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          Manage links
        </Link>
      </div>
    </div>
  );
}
