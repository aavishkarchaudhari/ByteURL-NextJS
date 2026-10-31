import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Link2, ArrowUpRight, ShieldCheck, Zap } from "lucide-react";

export default function AuthLayout({ children }) {
  const isMock = siteConfig.api.mode === "mock";
  const shortDomain = siteConfig.domains.shortDomain;

  return (
    <div className="bg-background min-h-screen flex flex-col lg:grid lg:grid-cols-2">
      {/* Left Column: Form and content */}
      <div className="flex flex-col min-h-screen px-4 py-8 sm:px-6 lg:px-12">
        <header className="flex items-center justify-between pb-6">
          <Link
            href={siteConfig.routes.home}
            className="font-display text-olive text-2xl font-medium tracking-[-0.08em] hover:opacity-90 transition-opacity"
            aria-label={`${siteConfig.brand.name} home`}
          >
            {siteConfig.brand.name.toLowerCase()}
          </Link>
          {isMock && (
            <span
              className="border-amber/30 bg-amber-tint text-amber-text inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
              role="status"
            >
              <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
              <span>Mock mode</span>
            </span>
          )}
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto outline-none"
        >
          {children}
        </main>
      </div>

      {/* Right Column: Decorative panel (desktop only) */}
      <div
        className="hidden lg:flex flex-col justify-center items-center relative overflow-hidden bg-gradient-to-br from-secondary/40 via-secondary/20 to-secondary/60 border-l border-border/80 p-12"
        aria-hidden="true"
      >
        <div className="w-full max-w-sm space-y-4">
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-olive/10 flex items-center justify-center text-olive">
                  <Link2 size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {shortDomain}/launch
                  </span>
                  <p className="text-[11px] text-muted-foreground truncate max-w-[170px]">
                    https://company.example/q4-release
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success-tint px-2 py-0.5 text-[10px] font-semibold text-success-text">
                <span className="size-1.5 rounded-full bg-success" />
                Active
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border/60">
              <div className="rounded-lg bg-secondary/40 p-2.5">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  Total clicks
                </span>
                <p className="font-heading text-lg font-bold text-foreground tabular-nums mt-0.5">
                  1,420
                </p>
              </div>
              <div className="rounded-lg bg-secondary/40 p-2.5">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  Unique visitors
                </span>
                <p className="font-heading text-lg font-bold text-foreground tabular-nums mt-0.5">
                  980
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/70 p-4 shadow-2xs backdrop-blur-sm flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-foreground font-medium">
              <ShieldCheck size={16} className="text-olive" strokeWidth={1.5} />
              <span>Link safety verified</span>
            </div>
            <span className="text-[11px] font-mono text-muted-foreground">0.0ms delay</span>
          </div>
        </div>
      </div>
    </div>
  );
}
