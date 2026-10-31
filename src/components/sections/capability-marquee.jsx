"use client";

import { useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  BarChart2,
  QrCode,
  Clock,
  Lock,
  Zap,
  FileSpreadsheet,
  Tag,
  Tags,
  Layers,
  Route,
  ShieldCheck,
  Pause,
  Play,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { groupShipStatus } from "@/lib/groupShipStatus";
import { cn } from "@/lib/cn";

const iconMap = {
  BarChart2,
  QrCode,
  Clock,
  Lock,
  Zap,
  FileSpreadsheet,
  Tag,
  Tags,
  Layers,
  Route,
  ShieldCheck,
};

function ChipItem({ chip, showPerItemBadge }) {
  const Icon = iconMap[chip.icon] || Tag;
  const isShipped = Boolean(chip.featureFlag && siteConfig.features[chip.featureFlag]);

  return (
    <div className="flex shrink-0 items-center gap-2.5 rounded-full border border-border/80 bg-card/80 px-4 py-2.5 shadow-xs transition-colors hover:border-border hover:bg-card">
      <Icon
        aria-hidden="true"
        size={16}
        strokeWidth={1.5}
        className="shrink-0 text-olive"
      />
      <span className="text-xs font-medium text-foreground whitespace-nowrap">
        {chip.label}
      </span>
      {showPerItemBadge && !isShipped && (
        <span className="rounded-full border border-border/60 bg-secondary/80 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
          Soon
        </span>
      )}
    </div>
  );
}

export function CapabilityMarquee({ className }) {
  const shouldReduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const chips = siteConfig.capabilityChips || [];

  const status = groupShipStatus(chips);
  // Show per-item "Soon" badge only when the group is mixed.
  // When all are unshipped show one group note instead.
  const showPerItemBadge = status === "mixed";

  return (
    <section
      aria-label="Platform capabilities"
      className={cn("w-full py-10 overflow-hidden", className)}
    >
      <div className="mb-3 text-center px-4">
        <p className="font-sans text-xs font-semibold tracking-[0.07em] uppercase text-[var(--text-secondary)]">
          Everything in one link platform
        </p>
        {status === "all" && (
          <p className="mt-2 text-xs text-[#5E5E5E]">
            These features are being built and will roll out in phases.
          </p>
        )}
      </div>

      {shouldReduceMotion ? (
        <ul className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-3 px-4">
          {chips.map((chip) => (
            <li key={chip.label}>
              <ChipItem chip={chip} showPerItemBadge={showPerItemBadge} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div
            className="group flex w-max gap-4 py-2 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
            style={{
              animation: "marquee 35s linear infinite",
              animationPlayState: isPaused ? "paused" : undefined,
            }}
          >
            <ul className="flex shrink-0 items-center gap-4">
              {chips.map((chip) => (
                <li key={chip.label}>
                  <ChipItem chip={chip} showPerItemBadge={showPerItemBadge} />
                </li>
              ))}
            </ul>
            <div aria-hidden="true" className="flex shrink-0 items-center gap-4">
              {chips.map((chip, idx) => (
                <ChipItem key={`dup-${chip.label}-${idx}`} chip={chip} showPerItemBadge={showPerItemBadge} />
              ))}
            </div>
          </div>
        </div>
      )}

      {!shouldReduceMotion && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            aria-label={
              isPaused
                ? "Play scrolling capabilities"
                : "Pause scrolling capabilities"
            }
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-border/80 bg-card/60 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-foreground hover:bg-card focus-visible:ring-2 focus-visible:ring-ring outline-none transition-colors"
          >
            {isPaused ? (
              <>
                <Play aria-hidden="true" size={14} strokeWidth={1.5} />
                <span>Play scrolling</span>
              </>
            ) : (
              <>
                <Pause aria-hidden="true" size={14} strokeWidth={1.5} />
                <span>Pause scrolling</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
