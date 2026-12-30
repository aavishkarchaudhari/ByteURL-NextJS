"use client";

import Link from "next/link";
import { ArrowRight, Link2, RefreshCw, AlertCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { Skeleton } from "@/components/ui/skeleton";

export function OverviewUsage({
  used = 0,
  isLoading = false,
  error = null,
  onRetry,
}) {
  const limit = siteConfig.linkRules.maxPerUser ?? 100;
  const rawPct = Math.min(100, (used / Math.max(1, limit)) * 100);
  const percentage = used > 0 && rawPct < 1 ? rawPct.toFixed(1) : String(Math.round(rawPct));
  const isNearLimit = rawPct >= 80;

  return (
    <div
      className="rounded-[24px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-6 shadow-[0_18px_45px_-20px_rgba(23,24,21,0.14)] flex flex-col justify-between"
      aria-label={`${used} of ${limit} links used`}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900] mt-0.5">
              <Link2 aria-hidden="true" size={17} strokeWidth={1.65} />
            </span>
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#171815]">
                Link usage
              </h2>
              <p className="text-xs text-[#4a4d44] mt-0.5">
                Total active and disabled links saved under your account.
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[#3b3d35] border border-[#171815]/10">
            Free account
          </span>
        </div>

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

            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#171815]/8 p-0.5">
              <div
                className={`h-full origin-left rounded-full transition-transform duration-500 ease-out ${
                  isNearLimit ? "bg-amber" : "bg-[#8cc600]"
                }`}
                style={{ width: "100%", transform: `scaleX(${Math.max(rawPct > 0 ? 0.025 : 0, rawPct / 100)})` }}
              />
            </div>

            <p className="mt-3 text-xs text-[#4a4d44] tabular-nums">
              {Math.max(0, limit - used)} links remaining on your account.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-[#171815]/8 flex items-center justify-between">
        <span className="text-xs text-[#4a4d44]">
          Manage or clean up existing links anytime.
        </span>
        <Link
          href={siteConfig.routes.links}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#171815] hover:text-[#4a6900] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] rounded"
        >
          <span>Manage links</span>
          <ArrowRight aria-hidden="true" size={13} strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
}
