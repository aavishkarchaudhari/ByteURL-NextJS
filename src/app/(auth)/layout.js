import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Link2 } from "lucide-react";

export default function AuthLayout({ children }) {
  const isMock = siteConfig.api.mode === "mock";

  return (
    <div className="bg-background min-h-screen flex flex-col lg:grid lg:grid-cols-2">
      {/* Left Column: Form and content */}
      <div className="flex flex-col min-h-screen px-4 py-8 sm:px-6 lg:px-12">
        <header className="flex items-center justify-between pb-6">
          <Link
            href={siteConfig.routes.home}
            className="font-logo text-xl font-bold tracking-tight text-foreground hover:opacity-90 transition-opacity"
            aria-label={`${siteConfig.brand.name} home`}
          >
            {siteConfig.brand.name.toLowerCase()}
          </Link>
          {isMock && (
            <span
              className="border-amber/30 bg-amber-tint text-amber-text inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
              role="status"
            >
              Mock mode: no real account is created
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
        className="hidden lg:flex flex-col justify-center items-center relative overflow-hidden bg-secondary/30 border-l border-border p-12"
        aria-hidden="true"
      >
        <div className="w-full max-w-sm space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-olive/10 flex items-center justify-center text-olive">
                <Link2 size={20} strokeWidth={1.5} />
              </div>
              <div>
                <div className="h-3.5 w-24 rounded bg-foreground/15 mb-1.5" />
                <div className="h-2.5 w-36 rounded bg-muted-foreground/20" />
              </div>
            </div>
            <div className="space-y-2 pt-2 border-t border-border/60">
              <div className="h-3 w-full rounded bg-foreground/10" />
              <div className="h-3 w-4/5 rounded bg-foreground/10" />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card/60 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="h-3 w-28 rounded bg-foreground/15" />
              <div className="h-5 w-16 rounded-full bg-olive/15" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

