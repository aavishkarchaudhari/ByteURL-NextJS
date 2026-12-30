"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  Link2,
  LogOut,
  Plus,
  User,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import bgImage from "../../../public/bg_image.png";
import bannerImg from "../../../public/images/dashboard-hero-banner.jpg";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { getSafeRedirect } from "@/lib/auth/safeRedirect";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
      className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] ${
        isActive
          ? "bg-white/85 text-[#171815] font-semibold shadow-[0_6px_20px_-10px_rgba(23,24,21,0.18)] border border-white"
          : "text-[#4a4d44] font-medium hover:bg-white/55 hover:text-[#171815] border border-transparent"
      }`}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-2 top-2.5 bottom-2.5 w-[3px] rounded-full bg-[#8cc600]"
        />
      )}
      <span
        className={`flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
          isActive
            ? "bg-[#e7eece] text-[#4a6900]"
            : "bg-transparent text-[#5c5f55]"
        }`}
      >
        <Icon aria-hidden="true" size={16} strokeWidth={1.65} />
      </span>
      <span>{item.label}</span>
    </Link>
  );
}

function NavLinks() {
  const pathname = usePathname();

  return (
    <div className="flex flex-row gap-2 overflow-x-auto scrollbar-none md:flex-col md:gap-6 md:overflow-visible">
      <ul className="flex flex-row gap-1.5 md:flex-col shrink-0">
        {primaryNav.map((item) => (
          <li key={item.href}>
            <NavItem item={item} pathname={pathname} />
          </li>
        ))}
      </ul>

      <div className="shrink-0">
        <h2 className="hidden md:block mb-2 px-3.5 text-xs font-semibold tracking-[0.08em] text-[#5c5f55] uppercase">
          Settings
        </h2>
        <ul className="flex flex-row gap-1.5 md:flex-col">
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
            <div className="flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-[#5c5f55]">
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
        <Skeleton className="h-44 w-full rounded-[26px] bg-white/50" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-[20px] bg-white/50" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-52 rounded-[24px] bg-white/50" />
          <Skeleton className="h-52 rounded-[24px] bg-white/50" />
        </div>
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

  const avatarLetter = user?.email ? user.email.slice(0, 1).toUpperCase() : "U";

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Global cohesive warm cream + lime landscape background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <Image
          src={bgImage}
          alt=""
          fill
          preload
          quality={85}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "rgba(246, 241, 232, 0.62)",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Clean frosted top bar — no persistent email text clutter */}
        <header className="sticky top-0 z-30 border-b border-white/80 bg-[#fcfaf6]/76 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                className="font-display text-[#171815] text-[26px] font-medium tracking-[-0.04em] hover:opacity-80 transition-opacity shrink-0"
                href="/"
              >
                byteurl
              </Link>
              <span className="hidden sm:inline-block text-[#171815]/20 select-none">
                /
              </span>
              <span className="hidden sm:inline-block text-xs font-medium text-[#4a4d44]">
                Dashboard
              </span>
            </div>

            {isAuthenticated && (
              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href={`${siteConfig.routes.links}?create=1`}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#171815] px-4 text-xs font-medium text-[#f5efe6] shadow-[0_8px_20px_-8px_rgba(23,24,21,0.45)] hover:bg-[#262920] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
                >
                  <Plus
                    aria-hidden="true"
                    size={15}
                    strokeWidth={2}
                    className="text-[#a3e635]"
                  />
                  <span>New link</span>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="Account menu"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/85 bg-white/75 pl-1.5 pr-2.5 py-1 text-xs font-medium text-[#171815] shadow-2xs backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-7 items-center justify-center rounded-full bg-[#e7eece] text-xs font-semibold text-[#3d5900]"
                    >
                      {avatarLetter}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      size={14}
                      strokeWidth={1.75}
                      className="text-[#4a4d44]"
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 rounded-2xl border border-white/85 bg-[#fcfaf6]/95 p-1.5 shadow-[0_18px_48px_-16px_rgba(23,24,21,0.22)] backdrop-blur-xl"
                  >
                    {user?.email && (
                      <>
                        <div className="px-2.5 py-2">
                          <p className="text-xs font-semibold text-[#171815]">
                            Signed in
                          </p>
                          <p className="truncate text-xs text-[#5c5f55]">
                            {user.email}
                          </p>
                        </div>
                        <DropdownMenuSeparator className="bg-[#171815]/8" />
                      </>
                    )}
                    <DropdownMenuItem
                      render={
                        <Link
                          href={siteConfig.routes.profileSettings}
                          className="flex w-full items-center gap-2 rounded-xl"
                        />
                      }
                    >
                      <User aria-hidden="true" size={14} strokeWidth={1.6} />
                      <span>Account settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-[#171815]/8" />
                    <DropdownMenuItem
                      disabled={isSigningOut}
                      onClick={handleSignOut}
                      className="rounded-xl text-destructive focus:text-destructive"
                    >
                      <LogOut aria-hidden="true" size={14} strokeWidth={1.6} />
                      <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </header>

        <DemoBanner />

        <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col md:flex-row">
          {/* Frosted sticky sidebar with bespoke promo artwork card */}
          <aside className="border-b border-white/75 bg-[#fcfaf6]/45 backdrop-blur-lg p-3 md:sticky md:top-16 md:flex md:h-[calc(100vh-4rem)] md:w-[236px] md:shrink-0 md:flex-col md:justify-between md:border-r md:border-b-0 md:p-4">
            <nav aria-label="Application">
              <Suspense fallback={<NavLinksFallback />}>
                <NavLinks />
              </Suspense>
            </nav>

            {/* Bespoke sidebar visual card (desktop only) */}
            <div className="hidden md:block mt-6">
              <div className="relative overflow-hidden rounded-[22px] border border-white/85 shadow-[0_18px_40px_-20px_rgba(23,24,21,0.18)]">
                <div className="relative h-52 w-full">
                  <Image
                    src={bannerImg}
                    alt=""
                    fill
                    sizes="220px"
                    className="object-cover object-[76%_55%]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(247,242,233,0.92) 0%, rgba(247,242,233,0.68) 44%, rgba(247,242,233,0.08) 100%)",
                    }}
                  />
                  <div className="relative z-10 p-4">
                    <div className="mb-2 inline-flex size-7 items-center justify-center rounded-lg bg-[#e7eece] text-[#4a6900]">
                      <Zap aria-hidden="true" size={14} strokeWidth={2} />
                    </div>
                    <p className="font-display text-lg font-medium leading-[1.15] tracking-[-0.02em] text-[#171815]">
                      Shorter links.
                      <br />
                      Bigger insights.
                    </p>
                    <p className="mt-1.5 text-xs leading-snug text-[#3b3d35]">
                      Fast redirects with privacy-first analytics.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            <Suspense
              fallback={
                <div className="mx-auto max-w-6xl space-y-6" aria-busy="true">
                  <Skeleton className="h-44 rounded-[26px] bg-white/50" />
                  <Skeleton className="h-64 rounded-[24px] bg-white/50" />
                </div>
              }
            >
              <AuthGuard>{children}</AuthGuard>
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}
