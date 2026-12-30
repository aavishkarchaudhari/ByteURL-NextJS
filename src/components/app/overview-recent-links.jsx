"use client";

import Link from "next/link";
import { ChevronRight, Clock, Plus, RefreshCw, AlertCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildShortUrl } from "@/lib/links/shortUrl";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { CopyButton } from "@/components/links/copy-button";
import { StatusBadge } from "@/components/links/status-badge";
import { Skeleton } from "@/components/ui/skeleton";

export function OverviewRecentLinks({
  links = [],
  isLoading = false,
  error = null,
  onRetry,
}) {
  return (
    <div className="rounded-[24px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-6 shadow-[0_18px_45px_-20px_rgba(23,24,21,0.14)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900] mt-0.5">
            <Clock aria-hidden="true" size={17} strokeWidth={1.65} />
          </span>
          <div>
            <h2 className="font-heading text-lg font-semibold text-[#171815]">
              Recent links
            </h2>
            <p className="text-xs text-[#4a4d44] mt-0.5">
              Your newest short links and click analytics shortcuts.
            </p>
          </div>
        </div>

        <Link
          href={siteConfig.routes.links}
          className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-[#171815]/10 bg-white/75 px-3.5 text-xs font-medium text-[#171815] hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
        >
          <span>View all</span>
          <ChevronRight aria-hidden="true" size={14} strokeWidth={1.75} />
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
              {getUserFacingReferenceId(error) && (
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  Reference ID: {getUserFacingReferenceId(error)}
                </p>
              )}
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
                >
                  <RefreshCw aria-hidden="true" size={12} strokeWidth={1.5} />
                  <span>Retry</span>
                </button>
              )}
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
              href={`${siteConfig.routes.links}?create=1`}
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
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 transition-colors hover:bg-secondary/20 -mx-2 px-2 rounded-lg"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`${siteConfig.routes.links}/${link.id}`}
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
                    href={`${siteConfig.routes.links}/${link.id}`}
                    aria-label={`View details for ${link.alias || link.code}`}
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
