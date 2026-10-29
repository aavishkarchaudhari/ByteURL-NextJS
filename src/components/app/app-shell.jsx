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
    <ul className="flex gap-1 md:flex-col">
      {navLinks.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <li key={href}>
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
              href={href}
            >
              <Icon aria-hidden="true" size={18} strokeWidth={1.5} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function NavLinksFallback() {
  return (
    <ul className="flex gap-1 md:flex-col">
      {navLinks.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            className="text-muted-foreground hover:bg-secondary/60 hover:text-foreground flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors"
            href={href}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.5} />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AppShell({ children }) {
  return (
    <div className="bg-background min-h-screen">
      <header className="border-border bg-glass-fill/80 border-b backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1200px] items-center px-4 sm:px-6">
          <Link className="font-logo text-xl font-bold tracking-tight" href="/">
            byteurl
          </Link>
          <span className="border-amber/30 bg-amber-tint text-amber-text ml-3 rounded-full border px-2 py-0.5 text-xs font-medium">
            Mock mode
          </span>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col md:flex-row">
        <nav
          aria-label="Application"
          className="border-border border-b p-3 md:min-h-[calc(100vh-4rem)] md:w-56 md:border-r md:border-b-0 md:p-4"
        >
          <Suspense fallback={<NavLinksFallback />}>
            <NavLinks />
          </Suspense>
        </nav>
        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
