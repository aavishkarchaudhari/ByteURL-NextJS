"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { siteConfig } from "@/config/site";

export function DashboardMockup() {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const shortDomain = siteConfig.domains.shortDomain;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 90%", "center 45%"],
  });

  // Tilted at initial entrance (~14deg), smoothly straightens to 0deg as user scrolls down
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative mx-auto w-full max-w-5xl px-2 pt-6 pb-2"
      style={{ perspective: "1200px" }}
    >
      {/* Illustrative data caption */}
      <p className="text-center text-[10px] text-muted-foreground italic mb-2 select-none">
        Sample data for illustration
      </p>
      <motion.div
        className="[mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)] will-change-transform"
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX,
                scale,
                transformOrigin: "center top",
              }
        }
      >
        {/* Outer glass border panel */}
        <div className="rounded-[24px] border border-border/80 bg-secondary/30 p-2.5 sm:p-4 shadow-[var(--shadow-card)] backdrop-blur-sm">
          {/* Main card */}
          <div className="rounded-[18px] border border-border bg-card p-4 sm:p-6 text-foreground shadow-xs">
            {/* Header row */}
            <div className="flex items-center justify-between border-b border-border/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-border" />
                  <div className="h-3 w-3 rounded-full bg-border" />
                  <div className="h-3 w-3 rounded-full bg-border" />
                </div>
                <span className="font-heading text-sm font-semibold text-foreground">
                  Overview
                </span>
                <span className="hidden sm:inline-block text-xs text-[var(--text-secondary)]">
                  Sample metrics
                </span>
              </div>
              <div className="rounded-md border border-border bg-secondary/40 px-2.5 py-1 text-xs text-[var(--text-secondary)] font-medium">
                Last 7 days
              </div>
            </div>

            {/* Stat blocks row */}
            <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border/60 bg-secondary/20 p-3 sm:p-4">
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  Total clicks
                </p>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    12,480
                  </span>
                  <span className="text-xs font-semibold text-[var(--success-text)]">
                    +12.4%
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-border/60 bg-secondary/20 p-3 sm:p-4">
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  Unique visitors
                </p>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    8,920
                  </span>
                  <span className="text-xs font-semibold text-[var(--success-text)]">
                    +8.1%
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-border/60 bg-secondary/20 p-3 sm:p-4">
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  Active links
                </p>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-foreground tabular-nums">
                    142
                  </span>
                  <span className="text-xs font-semibold text-[var(--success-text)]">
                    +4
                  </span>
                </div>
              </div>
            </div>

            {/* Charts and Data grid */}
            <div className="grid grid-cols-1 gap-4 pt-1 lg:grid-cols-3">
              {/* Line chart (2 cols on desktop) */}
              <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 lg:col-span-2">
                <div className="flex items-center justify-between pb-2">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    Click activity
                  </p>
                  <span className="text-xs text-[var(--text-secondary)]">
                    7-day trend
                  </span>
                </div>
                <div className="w-full pt-2">
                  <svg
                    viewBox="0 0 500 160"
                    className="h-32 sm:h-40 w-full overflow-visible"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient
                        id="chartGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#5A5E33" stopOpacity="0.28" />
                        <stop
                          offset="100%"
                          stopColor="#5A5E33"
                          stopOpacity="0.0"
                        />
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    <line
                      x1="0"
                      y1="30"
                      x2="500"
                      y2="30"
                      stroke="#E3DAD1"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="0"
                      y1="75"
                      x2="500"
                      y2="75"
                      stroke="#E3DAD1"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="0"
                      y1="120"
                      x2="500"
                      y2="120"
                      stroke="#E3DAD1"
                      strokeDasharray="4 4"
                    />
                    {/* Area fill */}
                    <path
                      d="M 10 115 Q 80 80, 150 95 T 290 55 T 410 40 T 490 25 L 490 140 L 10 140 Z"
                      fill="url(#chartGradient)"
                    />
                    {/* Main sparkline */}
                    <path
                      d="M 10 115 Q 80 80, 150 95 T 290 55 T 410 40 T 490 25"
                      stroke="#5A5E33"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    {/* Data points */}
                    <circle cx="150" cy="95" r="3.5" fill="#5A5E33" />
                    <circle cx="290" cy="55" r="3.5" fill="#5A5E33" />
                    <circle cx="410" cy="40" r="3.5" fill="#5A5E33" />
                    <circle cx="490" cy="25" r="4.5" fill="#5A5E33" />
                  </svg>
                  <div className="flex justify-between pt-1 text-[11px] text-[var(--text-secondary)]">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>
              </div>

              {/* Recent links and summary (1 col) */}
              <div className="space-y-3">
                <div className="rounded-xl border border-border/60 bg-secondary/15 p-4">
                  <p className="text-xs font-medium text-[var(--text-secondary)] mb-3">
                    Recent links
                  </p>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-foreground font-medium truncate max-w-[150px]">
                        {shortDomain}/launch
                      </span>
                      <span className="rounded-full bg-[var(--success-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--success-text)]">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-foreground font-medium truncate max-w-[150px]">
                        {shortDomain}/promo
                      </span>
                      <span className="rounded-full bg-[var(--success-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--success-text)]">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-foreground font-medium truncate max-w-[150px]">
                        {shortDomain}/docs
                      </span>
                      <span className="rounded-full bg-[var(--amber-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--amber-text)]">
                        Scanning
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-border/60 bg-secondary/15 p-4">
                  <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
                    Top geography
                  </p>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-secondary)]">United States</span>
                      <span className="font-medium text-foreground">48%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-secondary/60">
                      <div className="h-1.5 w-[48%] rounded-full bg-olive" />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[var(--text-secondary)]">Germany</span>
                      <span className="font-medium text-foreground">22%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-secondary/60">
                      <div className="h-1.5 w-[22%] rounded-full bg-olive/80" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

