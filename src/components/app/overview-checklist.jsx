"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Check, ArrowRight, RefreshCw, AlertCircle } from "lucide-react";
import { siteConfig, isFeatureEnabled } from "@/config/site";
import { linkService } from "@/lib/links/linkService";
import { Skeleton } from "@/components/ui/skeleton";

export function OverviewChecklist({ workspaceId }) {
  const [hasLinks, setHasLinks] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(workspaceId));
  const [error, setError] = useState(null);

  const checklist = siteConfig.gettingStartedChecklist || [];

  const checkLinks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await linkService.listLinks(workspaceId, {
        page: 1,
        pageSize: 1,
      });
      const count = response?.totalCount ?? response?.items?.length ?? 0;
      setHasLinks(count > 0);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    let isCurrent = true;
    if (!workspaceId) return undefined;

    linkService
      .listLinks(workspaceId, { page: 1, pageSize: 1 })
      .then((response) => {
        if (!isCurrent) return;
        const count = response?.totalCount ?? response?.items?.length ?? 0;
        setHasLinks(count > 0);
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
  }, [workspaceId]);

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="mb-4">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Getting started
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Complete these steps to set up your link workflow.
          </p>
        </div>

        {isLoading ? (
          <div
            className="space-y-4 pt-1"
            aria-busy="true"
            aria-label="Loading getting started checklist"
          >
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-8 w-16 rounded-lg" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-xs text-foreground"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                aria-hidden="true"
                size={16}
                className="text-destructive shrink-0 mt-0.5"
              />
              <div className="flex-1">
                <p className="font-semibold text-destructive">
                  Failed to load checklist
                </p>
                <p className="mt-1 text-muted-foreground">
                  {error.message || "Could not check workspace link status."}
                </p>
                {error.correlationId && (
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    Reference ID: {error.correlationId}
                  </p>
                )}
                <button
                  type="button"
                  onClick={checkLinks}
                  className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <RefreshCw aria-hidden="true" size={12} strokeWidth={1.5} />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {checklist.map((item) => {
              const isShipped =
                !item.featureFlag || isFeatureEnabled(item.featureFlag);
              const isDone = item.id === "create-link" && hasLinks;

              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-foreground">
                        {item.title}
                      </span>
                      {!isShipped && (
                        <span className="rounded-full border border-border/60 bg-secondary/80 px-1.5 py-0.5 text-xs font-semibold text-muted-foreground uppercase">
                          Soon
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {item.description}
                    </p>
                    {!isShipped && (
                      <span className="text-xs text-muted-foreground">
                        In development
                      </span>
                    )}
                  </div>

                  <div>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-tint px-2.5 py-1 text-xs font-medium text-success-text border border-success/20">
                        <Check aria-hidden="true" size={13} strokeWidth={2} />
                        <span>Done</span>
                      </span>
                    ) : isShipped ? (
                      <Link
                        href={item.href}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border/80 bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>Start</span>
                        <ArrowRight
                          aria-hidden="true"
                          size={13}
                          strokeWidth={1.5}
                        />
                      </Link>
                    ) : (
                      <span className="text-xs text-muted-foreground select-none">
                        Unavailable
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
