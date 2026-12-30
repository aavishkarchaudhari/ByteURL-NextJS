"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BarChart2,
  Link2,
  MousePointerClick,
  Plus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import bannerImg from "../../../public/images/dashboard-hero-banner.jpg";
import { linkService } from "@/lib/links/linkService";
import { siteConfig } from "@/config/site";
import { OverviewChecklist } from "@/components/app/overview-checklist";
import { OverviewUsage } from "@/components/app/overview-usage";
import { OverviewRecentLinks } from "@/components/app/overview-recent-links";

export function OverviewPage() {
  const limit = siteConfig.linkRules.maxPerUser ?? 100;

  const [links, setLinks] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await linkService.listLinks({
        page: 1,
        pageSize: 5,
        sort: "newest",
      });
      const items = response?.items || [];
      setLinks(items);
      setTotalCount(response?.totalCount ?? items.length);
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
        const items = response?.items || [];
        setLinks(items);
        setTotalCount(response?.totalCount ?? items.length);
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

  const rawPct = Math.min(100, (totalCount / Math.max(1, limit)) * 100);
  const usagePctLabel =
    totalCount > 0 && rawPct < 1 ? rawPct.toFixed(1) : String(Math.round(rawPct));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* Bespoke visual overview banner — no email-prefix greeting */}
      <header className="relative overflow-hidden rounded-[26px] border border-white/85 shadow-[0_24px_56px_-22px_rgba(23,24,21,0.2)]">
        <div className="relative min-h-[176px] sm:min-h-[192px] flex flex-col justify-between p-6 sm:p-8 sm:flex-row sm:items-end gap-5">
          <Image
            src={bannerImg}
            alt=""
            fill
            preload
            quality={88}
            sizes="(max-width: 1024px) 100vw, 1020px"
            className="object-cover object-right"
          />

          <div className="relative z-10 max-w-lg space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-3 py-1 font-sans text-xs font-medium text-[#1f2414] backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#8cc600]"
              />
              Workspace overview
            </span>
            <h1 className="font-display text-3xl sm:text-[42px] font-medium leading-[1.08] tracking-[-0.035em] text-[#171815]">
              Your links, <em className="italic font-normal text-[#72a300]">at a glance.</em>
            </h1>
            <p className="text-sm text-[#35372f]">
              Create short links, inspect click activity, and manage your account.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={loadOverview}
              disabled={isLoading}
              aria-label="Refresh overview"
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/85 bg-white/75 text-[#171815] backdrop-blur-md shadow-2xs transition-colors hover:bg-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
            >
              <RefreshCw
                aria-hidden="true"
                size={15}
                strokeWidth={1.75}
                className={isLoading ? "animate-spin" : undefined}
              />
            </button>
            <Link
              href={`${siteConfig.routes.links}?create=1`}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#171815] px-5 text-sm font-medium text-[#f5efe6] shadow-[0_10px_24px_-10px_rgba(23,24,21,0.5)] hover:bg-[#262920] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
            >
              <Plus
                aria-hidden="true"
                size={16}
                strokeWidth={2}
                className="text-[#a3e635]"
              />
              <span>Create link</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 4 frosted glass KPI cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-[20px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-5 shadow-[0_14px_36px_-18px_rgba(23,24,21,0.14)]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900]">
              <Link2 aria-hidden="true" size={16} strokeWidth={1.75} />
            </span>
            <span className="text-xs font-medium text-[#4a4d44]">
              Managed links
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <p className="font-heading text-3xl font-bold leading-none tabular-nums text-[#171815]">
              {isLoading ? "–" : totalCount}
            </p>
            <svg
              aria-hidden="true"
              viewBox="0 0 64 24"
              className="h-6 w-14 text-[#8cc600] opacity-85"
              fill="none"
            >
              <path
                d="M2 20 C 16 18, 22 10, 34 12 C 44 14, 52 6, 62 4"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="rounded-[20px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-5 shadow-[0_14px_36px_-18px_rgba(23,24,21,0.14)]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900]">
              <MousePointerClick aria-hidden="true" size={16} strokeWidth={1.75} />
            </span>
            <span className="text-xs font-medium text-[#4a4d44]">
              Quota used
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <p className="font-heading text-3xl font-bold leading-none tabular-nums text-[#171815]">
              {isLoading ? "–" : `${usagePctLabel}%`}
            </p>
            <span className="font-mono text-xs text-[#5c5f55]">/ {limit}</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#171815]/8">
            <div
              className="h-full origin-left rounded-full bg-[#8cc600] transition-transform duration-500 ease-out"
              style={{
                width: "100%",
                transform: `scaleX(${Math.max(
                  rawPct > 0 ? 0.03 : 0,
                  rawPct / 100
                )})`,
              }}
            />
          </div>
        </div>

        <div className="rounded-[20px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-5 shadow-[0_14px_36px_-18px_rgba(23,24,21,0.14)]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900]">
              <BarChart2 aria-hidden="true" size={16} strokeWidth={1.75} />
            </span>
            <span className="text-xs font-medium text-[#4a4d44]">
              Analytics window
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <p className="font-heading text-3xl font-bold leading-none tabular-nums text-[#171815]">
              365d
            </p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[20px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-5 shadow-[0_14px_36px_-18px_rgba(23,24,21,0.14)]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900]">
              <ShieldCheck aria-hidden="true" size={16} strokeWidth={1.75} />
            </span>
            <span className="text-xs font-medium text-[#4a4d44]">
              Raw IPs stored
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <p className="font-heading text-3xl font-bold leading-none tabular-nums text-[#171815]">
              0
            </p>
            <span className="rounded-full bg-[#e7eece] px-2 py-0.5 text-xs font-medium text-[#4a6900]">
              Privacy-first
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OverviewChecklist
          hasLinks={totalCount > 0}
          isLoading={isLoading}
          error={error}
          onRetry={loadOverview}
        />
        <OverviewUsage
          used={totalCount}
          isLoading={isLoading}
          error={error}
          onRetry={loadOverview}
        />
      </div>

      <div>
        <OverviewRecentLinks
          links={links}
          isLoading={isLoading}
          error={error}
          onRetry={loadOverview}
        />
      </div>
    </div>
  );
}
