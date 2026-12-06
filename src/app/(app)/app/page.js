"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { siteConfig } from "@/config/site";
import { OverviewChecklist } from "@/components/app/overview-checklist";
import { OverviewUsage } from "@/components/app/overview-usage";
import { OverviewRecentLinks } from "@/components/app/overview-recent-links";

export default function AppOverviewPage() {
  const { user } = useAuth();
  const displayName = user?.email || "there";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1 min-w-0">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl truncate">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Create short links, inspect click activity, and manage your account.
          </p>
        </div>

        <Link
          href={`${siteConfig.routes.links}?create=1`}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[var(--shadow-btn)] hover:opacity-90 transition-opacity"
        >
          <Plus aria-hidden="true" size={16} strokeWidth={1.5} />
          <span>Create link</span>
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OverviewChecklist />
        <OverviewUsage />
      </div>

      <div>
        <OverviewRecentLinks />
      </div>
    </div>
  );
}
