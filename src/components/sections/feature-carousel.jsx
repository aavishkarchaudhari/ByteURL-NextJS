"use client";

import { useState, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/layout/reveal";
import {
  Clock,
  FileSpreadsheet,
  Pause,
  Play,
  QrCode,
  Route,
  Tag,
  Users,
} from "lucide-react";

const ICON_MAP = {
  QrCode,
  Clock,
  FileSpreadsheet,
  Tag,
  Users,
  Route,
};

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window === "undefined") return () => {};
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      mediaQuery.addEventListener("change", notify);
      return () => mediaQuery.removeEventListener("change", notify);
    },
    () =>
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false,
    () => false
  );
}

function CapabilityCard({ item }) {
  const Icon = ICON_MAP[item.icon] || Tag;
  const isShipped = Boolean(
    siteConfig.features && siteConfig.features[item.featureFlag]
  );

  return (
    <article className="group w-[290px] sm:w-[348px] shrink-0 flex flex-col">
      <div className="flex h-full flex-col rounded-[22px] bg-[#fcfaf6]/72 backdrop-blur-xl border border-white/85 overflow-hidden shadow-[0_18px_45px_-18px_rgba(23,24,21,0.16)] transition-all duration-300 ease-out group-hover:bg-[#fcfaf6]/86 group-hover:-translate-y-1">
        {/* Bespoke UI illustration area */}
        <div className="h-[200px] sm:h-[216px] bg-gradient-to-br from-[#8cc600]/14 via-white/35 to-[#171815]/6 relative flex items-center justify-center p-5 border-b border-white/70">
          <CarouselPreview preview={item.preview} Icon={Icon} />

          {/* Glass overlay card containing stat chip and status badge */}
          <div className="absolute bottom-3 left-3 right-3 rounded-[14px] px-3.5 py-2 bg-white/75 backdrop-blur-md border border-white/90 flex items-center justify-between shadow-2xs">
            <span className="text-xs font-semibold text-[#171815] tracking-tight">
              {item.statChip}
            </span>
            {isShipped ? (
              <span className="text-xs font-medium text-[#4a6900] bg-[#e7eece] px-2 py-0.5 rounded-full border border-[#8cc600]/30">
                Ready
              </span>
            ) : (
              <span className="text-xs font-medium text-[#4a4d44] bg-white/80 px-2 py-0.5 rounded-full border border-[#171815]/10">
                Soon
              </span>
            )}
          </div>
        </div>

        {/* Card Content */}
        <div className="p-6 flex flex-col justify-between flex-1">
          <div>
            <h3 className="font-display text-2xl font-medium text-[#171815] tracking-[-0.025em] mb-2">
              {item.title}
            </h3>
            <p className="text-sm text-[#3b3d35] leading-[1.65]">
              {item.description}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export function FeatureCarousel() {
  const items = siteConfig.featureCarousel || [];
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  if (!items.length) return null;

  return (
    <section
      id="capabilities"
      aria-label="Features showcase"
      className="py-16 sm:py-24 bg-transparent relative overflow-x-clip"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-4 py-1.5 font-sans text-xs font-medium text-[#1f2414] backdrop-blur-sm">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#8cc600]" />
                Capabilities
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#171815] tracking-[-0.035em] mt-4">
                Everything a link{" "}
                <em className="italic font-normal text-[#79ad00]">needs.</em>
              </h2>
              <p className="text-base sm:text-lg text-[#2b2d26] mt-3 max-w-xl">
                From a first short link to a team-wide link program.
              </p>
            </div>

            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-pressed={isPaused}
                aria-label={
                  isPaused
                    ? "Resume scrolling capability cards"
                    : "Pause scrolling capability cards"
                }
                className="inline-flex min-h-11 items-center gap-2 self-start sm:self-auto rounded-full border border-white/80 bg-white/70 px-4 py-2 text-xs font-medium text-[#171815] backdrop-blur-md transition-colors hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
              >
                {isPaused ? (
                  <>
                    <Play aria-hidden="true" size={14} strokeWidth={1.75} />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause aria-hidden="true" size={14} strokeWidth={1.75} />
                    <span>Pause</span>
                  </>
                )}
              </button>
            )}
          </div>
        </Reveal>
      </div>

      {/* Seamless infinite round-robin right-to-left sliding track */}
      {prefersReducedMotion ? (
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <CapabilityCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      ) : (
        <div className="relative w-full overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
          <div
            className="flex w-max hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
            style={{
              animation: "marquee 42s linear infinite",
              animationPlayState: isPaused ? "paused" : undefined,
            }}
          >
            <div className="flex shrink-0 items-stretch gap-6 pr-6">
              {items.map((item) => (
                <CapabilityCard key={item.id} item={item} />
              ))}
            </div>
            <div aria-hidden="true" className="flex shrink-0 items-stretch gap-6 pr-6">
              {items.map((item) => (
                <CapabilityCard key={`dup-${item.id}`} item={item} />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function CarouselPreview({ preview, Icon }) {
  switch (preview) {
    case "qr":
      return (
        <div aria-hidden="true" className="mb-8 flex items-center gap-3 rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs">
          <div className="grid size-14 grid-cols-4 gap-0.5 rounded-md bg-white p-1.5 border border-border/60">
            {[1,1,1,0, 1,0,1,1, 1,1,0,1, 0,1,1,1].map((bit, i) => (
              <span
                key={i}
                className={bit ? "rounded-[1px] bg-foreground" : "rounded-[1px] bg-transparent"}
              />
            ))}
          </div>
          <div className="text-left space-y-1">
            <p className="font-mono text-xs font-semibold text-foreground">/launch-qr</p>
            <div className="flex gap-1.5">
              <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]">PNG</span>
              <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]">SVG</span>
            </div>
          </div>
        </div>
      );
    case "expiry":
      return (
        <div aria-hidden="true" className="mb-8 w-full max-w-[216px] rounded-xl border border-border/80 bg-card/90 p-3.5 shadow-xs space-y-2.5 text-left">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">Link expiration</span>
            <span className="rounded-full bg-[var(--amber-tint)] px-2 py-0.5 text-xs font-semibold text-[var(--amber-text)]">Active</span>
          </div>
          <div className="rounded-lg border border-border/70 bg-secondary/40 px-2.5 py-1.5 font-mono text-xs text-foreground tabular-nums">
            2026-12-31 23:59 UTC
          </div>
          <div className="h-1.5 w-full rounded-full bg-secondary">
            <div className="h-full w-2/3 rounded-full bg-[var(--amber)]" />
          </div>
        </div>
      );
    case "bulk":
      return (
        <div aria-hidden="true" className="mb-8 w-full max-w-[224px] rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs space-y-1.5 text-left font-mono text-xs">
          <div className="flex justify-between border-b border-border/60 pb-1 text-[var(--text-secondary)]">
            <span>code</span>
            <span>status</span>
          </div>
          <div className="flex justify-between text-foreground"><span>spring-26</span><span className="text-[var(--success-text)]">ok</span></div>
          <div className="flex justify-between text-foreground"><span>docs-home</span><span className="text-[var(--success-text)]">ok</span></div>
          <div className="flex justify-between text-foreground"><span>q4-notes</span><span className="text-[var(--success-text)]">ok</span></div>
        </div>
      );
    case "utm":
      return (
        <div aria-hidden="true" className="mb-8 w-full max-w-[224px] rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs text-left space-y-2">
          <p className="font-mono text-xs text-[var(--text-secondary)] truncate">?utm_source=newsletter</p>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-[var(--olive)]/12 px-2 py-0.5 font-mono text-xs text-[var(--olive)]">email</span>
            <span className="rounded-full bg-[var(--amber-tint)] px-2 py-0.5 font-mono text-xs text-[var(--amber-text)]">launch</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]">header</span>
          </div>
        </div>
      );
    case "workspaces":
      return (
        <div aria-hidden="true" className="mb-8 w-full max-w-[216px] rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs space-y-2 text-left text-xs">
          {[["Owner", "Full access"], ["Admin", "Manage links"], ["Member", "Create & edit"]].map(([role, desc]) => (
            <div key={role} className="flex items-center justify-between">
              <span className="font-semibold text-foreground">{role}</span>
              <span className="text-[var(--text-secondary)]">{desc}</span>
            </div>
          ))}
        </div>
      );
    case "routing":
      return (
        <div aria-hidden="true" className="mb-8 w-full max-w-[224px] rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs space-y-2 text-left text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">iOS</span>
            <span className="text-[var(--olive)] font-medium">→ App Store</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">Web</span>
            <span className="text-foreground">→ /landing</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden flex">
            <div className="h-full w-3/5 bg-[var(--olive)]" />
            <div className="h-full w-2/5 bg-[var(--amber)]" />
          </div>
        </div>
      );
    default:
      return (
        <div className="mb-8 w-16 h-16 rounded-2xl bg-background/85 shadow-sm flex items-center justify-center text-[var(--olive)] border border-[var(--border-soft)]">
          <Icon className="w-8 h-8" strokeWidth={1.5} />
        </div>
      );
  }
}

