"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Menu, X, ChevronDown, ArrowRight, LogOut } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { cn } from "@/lib/cn";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const { isAuthenticated, isLoading, logout } = useAuth();
  const sheetRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 10);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    function onKeyDown(e) {
      if (e.key === "Escape") {
        closeMobile();
      }
      if (e.key === "Tab") {
        const focusable = sheetRef.current?.querySelectorAll(
          'a[href], button, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    const firstFocusable = sheetRef.current?.querySelector(
      'a[href], button, [tabindex]:not([tabindex="-1"])'
    );
    firstFocusable?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen, closeMobile]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 w-full">
      <nav
        aria-label="Main navigation"
        className={cn(
          "relative h-[var(--nav-height)] border-b transition-all duration-300",
          scrolled
            ? "border-border/70 bg-[var(--surface-glass-strong)] shadow-[0_6px_24px_-12px_rgba(36,36,36,0.12)] backdrop-blur-md"
            : "border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto flex h-full w-full max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Logo */}
        <Link
          href="/"
          className="font-display text-[#171815] text-[28px] font-medium tracking-[-0.04em] transition-opacity hover:opacity-80"
        >
          byteurl
        </Link>

        {/* Desktop center links */}
        <div className="hidden items-center gap-8 lg:flex">
          {siteConfig.navLinks.map((link) =>
            link.children ? (
              <div key={link.label} className="relative">
                <button
                  onClick={() =>
                    setDropdownOpen(
                      dropdownOpen === link.label ? null : link.label
                    )
                  }
                  onBlur={(e) => {
                    if (!e.currentTarget.parentNode.contains(e.relatedTarget)) {
                      setDropdownOpen(null);
                    }
                  }}
                  className="text-foreground hover:text-olive inline-flex items-center gap-1 font-sans text-base transition-colors"
                  aria-expanded={dropdownOpen === link.label}
                  aria-haspopup="true"
                >
                  {link.label}
                  <ChevronDown
                    className={cn(
                      "size-4 transition-transform",
                      dropdownOpen === link.label && "rotate-180"
                    )}
                    strokeWidth={1.5}
                  />
                </button>
                {dropdownOpen === link.label && (
                  <div className="border-border/80 bg-background/95 backdrop-blur-md absolute top-full left-0 mt-2 w-52 rounded-[var(--radius-lg)] border p-1.5 shadow-[var(--shadow-card)] animate-in fade-in-0 zoom-in-95 duration-150 z-50">
                    {link.children.map((child) => (
                      <Link
                        key={child.label}
                        href={child.href}
                        onClick={() => setDropdownOpen(null)}
                        className="text-foreground hover:bg-secondary/70 hover:text-olive flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-colors"
                      >
                        <span>{child.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className="relative py-1 text-[#1f211c] hover:text-[#171815] font-sans text-[15px] font-medium transition-colors after:bg-[#7fb300] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                {link.label}
              </Link>
            )
          )}
        </div>

        {/* Desktop right actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {!isLoading && isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => logout()}
                className="bg-secondary text-secondary-foreground inline-flex items-center gap-1.5 rounded-[var(--radius-md)] px-4 py-2.5 font-sans text-base font-medium transition-colors hover:bg-[var(--sand-2)]"
              >
                <LogOut className="size-4" strokeWidth={1.5} />
                <span>Sign out</span>
              </button>
              <Link
                href={siteConfig.routes.app}
                className="group bg-[#171815] text-[#f5efe6] inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-sm font-medium shadow-[0_8px_22px_-8px_rgba(23,24,21,0.45)] transition-all hover:bg-[#242620] hover:-translate-y-px"
              >
                <span>Dashboard</span>
                <ArrowRight
                  className="size-4 text-[var(--lime-bright)] transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </Link>
            </>
          ) : (
            <>
              <Link
                href={siteConfig.routes.login}
                className="rounded-full border border-[#171815]/12 bg-[#f5efe6]/75 backdrop-blur-sm px-5 py-2.5 font-sans text-sm font-medium text-[#171815] transition-colors hover:bg-[#f5efe6]"
              >
                Log in
              </Link>
              <Link
                href={siteConfig.routes.signup}
                className="group bg-[#171815] text-[#f5efe6] inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-sm font-medium shadow-[0_8px_22px_-8px_rgba(23,24,21,0.45)] transition-all hover:bg-[#242620] hover:-translate-y-px"
              >
                <span>Get started free</span>
                <ArrowRight
                  className="size-4 text-[var(--lime-bright)] transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          ref={triggerRef}
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="bg-amber-tint flex size-11 items-center justify-center rounded-[var(--radius-md)] lg:hidden"
        >
          <Menu className="text-foreground size-5" strokeWidth={1.5} />
        </button>
        </div>
        {scrolled && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0">
            <ScrollProgress />
          </div>
        )}
      </nav>

      {/* Mobile sheet overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 lg:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          "bg-background fixed inset-x-0 top-0 z-50 flex max-h-dvh flex-col overflow-y-auto p-5 shadow-lg transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-y-0" : "-translate-y-full"
        )}
      >
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={closeMobile}
            className="font-display text-olive text-[28px] font-medium tracking-[-0.08em]"
          >
            byteurl
          </Link>
          <button
            onClick={closeMobile}
            aria-label="Close menu"
            className="bg-amber-tint flex size-11 items-center justify-center rounded-[var(--radius-md)]"
          >
            <X className="text-foreground size-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-8 flex flex-col gap-4">
          {siteConfig.navLinks.map((link) =>
            link.children ? (
              <div key={link.label} className="flex flex-col gap-2">
                <span className="text-foreground font-sans text-lg font-medium">
                  {link.label}
                </span>
                {link.children.map((child) => (
                  <Link
                    key={child.label}
                    href={child.href}
                    onClick={closeMobile}
                    className="hover:text-foreground pl-4 font-sans text-base text-[var(--text-secondary)] transition-colors"
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMobile}
                className="text-foreground hover:text-olive font-sans text-lg font-medium transition-colors"
              >
                {link.label}
              </Link>
            )
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          {!isLoading && isAuthenticated ? (
            <>
              <Link
                href={siteConfig.routes.app}
                onClick={closeMobile}
                className="bg-primary text-primary-foreground inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] px-4 py-3 font-sans text-base font-medium shadow-[var(--shadow-btn)]"
              >
                Dashboard
                <ArrowRight className="size-4" strokeWidth={1.5} />
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  closeMobile();
                }}
                className="bg-secondary text-secondary-foreground inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] px-4 py-3 font-sans text-base font-medium"
              >
                <LogOut className="size-4" strokeWidth={1.5} />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href={siteConfig.routes.login}
                onClick={closeMobile}
                className="bg-secondary text-secondary-foreground rounded-[var(--radius-md)] px-4 py-3 text-center font-sans text-base font-medium"
              >
                Log in
              </Link>
              <Link
                href={siteConfig.routes.signup}
                onClick={closeMobile}
                className="bg-primary text-primary-foreground inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] px-4 py-3 font-sans text-base font-medium shadow-[var(--shadow-btn)]"
              >
                Get started free
                <ArrowRight className="size-4" strokeWidth={1.5} />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
