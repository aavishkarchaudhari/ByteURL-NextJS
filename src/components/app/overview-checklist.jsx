"use client";

import Link from "next/link";
import {
  ArrowRight,
  AlertCircle,
  BarChart2,
  Check,
  Plus,
  RefreshCw,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { Skeleton } from "@/components/ui/skeleton";

const STEP_ICONS = {
  "create-link": Plus,
  "manage-links": BarChart2,
  "account-settings": ShieldCheck,
};

export function OverviewChecklist({
  hasLinks = false,
  isLoading = false,
  error = null,
  onRetry,
}) {
  const checklist = siteConfig.gettingStartedChecklist || [];

  return (
    <div className="rounded-[24px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-6 shadow-[0_18px_45px_-20px_rgba(23,24,21,0.14)] flex flex-col justify-between">
      <div>
        <div className="mb-4 flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900] mt-0.5">
            <Rocket aria-hidden="true" size={17} strokeWidth={1.65} />
          </span>
          <div>
            <h2 className="font-heading text-lg font-semibold text-[#171815]">
              Getting started
            </h2>
            <p className="text-xs text-[#4a4d44] mt-0.5">
              Quick actions to start managing and sharing your short links.
            </p>
          </div>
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
          <ul className="divide-y divide-[#171815]/8">
            {checklist.map((item) => {
              const isDone = item.id === "create-link" && hasLinks;
              const StepIcon = STEP_ICONS[item.id] || ArrowRight;

              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 gap-3.5"
                >
                  <span
                    aria-hidden="true"
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full border ${
                      isDone
                        ? "border-[#8cc600]/30 bg-[#e7eece] text-[#4a6900]"
                        : "border-[#171815]/8 bg-white/80 text-[#3f4238]"
                    }`}
                  >
                    <StepIcon size={15} strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-sm text-[#171815]">
                      {item.title}
                    </span>
                    <p className="text-xs text-[#4a4d44] mt-0.5 truncate">
                      {item.description}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {isDone ? (
                      <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#e7eece] px-3.5 text-xs font-semibold text-[#3d5900] border border-[#8cc600]/30">
                        <Check aria-hidden="true" size={13} strokeWidth={2.5} />
                        <span>Done</span>
                      </span>
                    ) : (
                      <Link
                        href={item.href}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#171815]/10 bg-white/80 px-3.5 text-xs font-medium text-[#171815] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
                      >
                        <span>Open</span>
                        <ArrowRight
                          aria-hidden="true"
                          size={13}
                          strokeWidth={1.75}
                        />
                      </Link>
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
