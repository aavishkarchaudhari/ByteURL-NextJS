"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ChevronRight, Plus, RefreshCw, AlertCircle } from "lucide-react";
import { linkService } from "@/lib/links/linkService";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { CopyButton } from "@/components/links/copy-button";
import { StatusBadge } from "@/components/links/status-badge";
import { Skeleton } from "@/components/ui/skeleton";

export function OverviewRecentLinks() {
  const [links, setLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecentLinks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await linkService.listLinks({
        page: 1,
        pageSize: 5,
        sort: "newest",
      });
      setLinks(response?.items || []);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    linkService
      .listLinks({
        page: 1,
        pageSize: 5,
        sort: "newest",
      })
      .then((response) => {
        if (!isCurrent) return;
        setLinks(response?.items || []);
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

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Recent links
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Your newest short links and click analytics shortcuts.
          </p>
        </div>

        <Link
          href="/app/links"
          className="inline-flex items-center gap-1 text-xs font-medium text-olive hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1.5 py-1"
        >
          <span>View all</span>
          <ChevronRight aria-hidden="true" size={14} strokeWidth={1.5} />
        </Link>
      </div>

      {isLoading ? (
        <div
          className="space-y-3 pt-2"
          aria-busy="true"
          aria-label="Loading recent links"
        >
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 rounded-xl border border-border/50 bg-secondary/20 p-3"
            >
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="size-8 rounded-lg" />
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
                Failed to load recent links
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
                onClick={fetchRecentLinks}
                className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
              >
                <RefreshCw aria-hidden="true" size={12} strokeWidth={1.5} />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </div>
      ) : links.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 p-8 text-center">
          <p className="text-sm font-medium text-foreground">No links yet</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
            Once you create a short link, your most recently shortened
            destinations will appear here.
          </p>
          <div className="mt-4">
            <Link
              href="/app/links?create=1"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 shadow-[var(--shadow-btn)] transition-all"
            >
              <Plus aria-hidden="true" size={14} strokeWidth={1.5} />
              <span>Create link</span>
            </Link>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-border/60">
          {links.map((link) => {
            const shortUrl = buildShortUrl(link);
            return (
              <li
                key={link.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/app/links/${link.id}`}
                      className="font-mono text-xs font-medium text-foreground hover:text-olive hover:underline truncate"
                    >
                      {shortUrl}
                    </Link>
                    <StatusBadge status={link.status} isExpired={link.isExpired} />
                  </div>
                  <p className="mt-0.5 truncate font-sans text-xs text-muted-foreground">
                    {link.title ? `${link.title} · ` : ""}
                    {link.destination}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <CopyButton link={link} />
                  <Link
                    href={`/app/links/${link.id}`}
                    aria-label={`View details for ${link.alias}`}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronRight
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.5}
                    />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
