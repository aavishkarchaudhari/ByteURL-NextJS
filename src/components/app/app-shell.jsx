"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutDashboard, Link2, LogOut, User } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { getSafeRedirect } from "@/lib/auth/safeRedirect";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Skeleton } from "@/components/ui/skeleton";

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
  },
];

const settingsNav = [
  {
    href: siteConfig.routes.profileSettings,
    label: "Account",
    icon: User,
  },
];

function NavItem({ item, pathname }) {
  const Icon = item.icon;
  const isActive = item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);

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

function AuthGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading || isAuthenticated) return;
    const query = searchParams?.toString();
    const fullPath = query ? `${pathname}?${query}` : pathname;
    const safeNext = getSafeRedirect(fullPath, siteConfig.routes.appHome);
    const params = new URLSearchParams({ next: safeNext });
    router.replace(`${siteConfig.routes.login}?${params.toString()}`);
  }, [isLoading, isAuthenticated, pathname, searchParams, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-6xl space-y-6" aria-busy="true">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return children;
}

export function AppShell({ children }) {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await logout();
      toast.success("Signed out");
      router.replace(siteConfig.routes.login);
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="bg-background min-h-screen">
      <header className="border-border/80 bg-[var(--glass-fill)] border-b backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              className="font-display text-olive text-2xl font-medium tracking-[-0.08em] hover:opacity-90 transition-opacity shrink-0"
              href="/"
            >
              byteurl
            </Link>
            <span className="hidden sm:inline-block text-border/80 select-none">
              /
            </span>
            <span className="hidden sm:inline-block text-xs font-medium text-muted-foreground">
              Dashboard
            </span>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-3 min-w-0">
              {user?.email && (
                <span className="hidden sm:inline-block truncate max-w-[220px] text-xs font-medium text-muted-foreground">
                  {user.email}
                </span>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LogOut aria-hidden="true" size={14} strokeWidth={1.5} />
                <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          )}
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
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl space-y-6" aria-busy="true">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-64 rounded-2xl" />
              </div>
            }
          >
            <AuthGuard>{children}</AuthGuard>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
