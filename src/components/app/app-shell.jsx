"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Link2,
  LayoutDashboard,
  Building2,
  Users,
  User,
} from "lucide-react";
import { siteConfig, isFeatureEnabled } from "@/config/site";
import { DemoBanner } from "@/components/layout/demo-banner";

const primaryNav = [
  {
    href: siteConfig.routes.app,
    label: "Overview",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: siteConfig.routes.links,
    label: "Links",
    icon: Link2,
    feature: "links",
  },
];

const settingsNav = [
  {
    href: siteConfig.routes.workspaceSettings,
    label: "Workspace",
    icon: Building2,
    feature: "workspaces",
  },
  {
    href: siteConfig.routes.memberSettings,
    label: "Members",
    icon: Users,
    feature: "workspaces",
  },
  {
    href: siteConfig.routes.profileSettings,
    label: "Profile",
    icon: User,
  },
];

function NavItem({ item, pathname }) {
  const Icon = item.icon;
  const isEnabled = !item.feature || isFeatureEnabled(item.feature);
  const isActive = isEnabled && (
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  if (!isEnabled) {
    return (
      <div
        role="link"
        aria-disabled="true"
        className="flex min-h-11 flex-col justify-center rounded-lg px-3.5 py-1.5 opacity-60 cursor-not-allowed select-none"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Icon aria-hidden="true" size={18} strokeWidth={1.5} className="text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">{item.label}</span>
          </div>
          <span className="rounded-full border border-border/60 bg-secondary/80 px-1.5 py-0.5 text-xs font-semibold text-muted-foreground uppercase">
            Soon
          </span>
        </div>
        <span className="text-xs text-muted-foreground pl-[30px]">In development</span>
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        isActive
          ? "bg-secondary text-foreground shadow-2xs font-semibold"
          : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
      }`}
    >
      <Icon
        aria-hidden="true"
        size={18}
        strokeWidth={1.5}
        className={isActive ? "text-olive" : "text-muted-foreground"}
      />
      <span>{item.label}</span>
    </Link>
  );
}

function NavLinks() {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex gap-1.5 flex-col">
        {primaryNav.map((item) => (
          <li key={item.href}>
            <NavItem item={item} pathname={pathname} />
          </li>
        ))}
      </ul>

      <div>
        <h2 className="mb-2 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Settings
        </h2>
        <ul className="flex gap-1.5 flex-col">
          {settingsNav.map((item) => (
            <li key={item.href}>
              <NavItem item={item} pathname={pathname} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function NavLinksFallback() {
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex gap-1.5 flex-col">
        {primaryNav.map((item) => (
          <li key={item.href}>
            <div className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium text-muted-foreground">
              <span>{item.label}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AppShell({ children }) {
  return (
    <div className="bg-background min-h-screen">
      <header className="border-border/80 bg-[var(--glass-fill)] border-b backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              className="font-display text-olive text-2xl font-medium tracking-[-0.08em] hover:opacity-90 transition-opacity"
              href="/"
            >
              byteurl
            </Link>
            <span className="hidden sm:inline-block text-border/80 select-none">/</span>
            <span className="hidden sm:inline-block text-xs font-medium text-muted-foreground">
              Workspace
            </span>
          </div>

        </div>
      </header>
      <DemoBanner />
      <div className="mx-auto flex w-full max-w-[1200px] flex-col md:flex-row">
        <nav
          aria-label="Application"
          className="border-border/80 border-b p-3 md:min-h-[calc(100vh-4rem)] md:w-56 md:border-r md:border-b-0 md:p-4"
        >
          <Suspense fallback={<NavLinksFallback />}>
            <NavLinks />
          </Suspense>
        </nav>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
