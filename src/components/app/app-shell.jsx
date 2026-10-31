"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Link2, LayoutDashboard } from "lucide-react";
import { siteConfig } from "@/config/site";

const navLinks = [
  { href: siteConfig.routes.app, label: "Overview", icon: LayoutDashboard },
  { href: siteConfig.routes.links, label: "Links", icon: Link2 },
];

function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="flex gap-1.5 md:flex-col">
      {navLinks.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href || (href !== siteConfig.routes.app && pathname.startsWith(href));
        return (
          <li key={href}>
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isActive
                  ? "bg-secondary text-foreground shadow-2xs font-semibold"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              }`}
              href={href}
            >
              <Icon
                aria-hidden="true"
                size={18}
                strokeWidth={1.5}
                className={isActive ? "text-olive" : "text-muted-foreground"}
              />
              <span>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function NavLinksFallback() {
  return (
    <ul className="flex gap-1.5 md:flex-col">
      {navLinks.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            className="text-muted-foreground hover:bg-secondary/60 hover:text-foreground flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors"
            href={href}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.5} />
            <span>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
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

          <div className="flex items-center gap-3">
            <span className="border-amber/30 bg-amber-tint text-amber-text inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium">
              <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
              <span>Mock mode</span>
            </span>
          </div>
        </div>
      </header>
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
