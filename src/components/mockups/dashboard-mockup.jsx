"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { BarChart2, Clock, LayoutDashboard, Link2, ShieldCheck } from "lucide-react";
import { getShortDisplayHost } from "@/lib/links/shortUrl";

const SAMPLE_LINKS = [
  { code: "launch", dest: "product.example/v2", clicks: "4,820", pct: 86, status: "Active", tone: "success" },
  { code: "promo", dest: "store.example/spring", clicks: "2,190", pct: 54, status: "Active", tone: "success" },
  { code: "brief", dest: "docs.example/guide", clicks: "640", pct: 28, status: "Expires 3d", tone: "amber" },
];

export function DashboardMockup() {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const shortDomain = getShortDisplayHost();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 92%", "center 42%"],
  });

  // Tilted gently at initial entrance, smoothly straightens as user scrolls into view
  const rotateX = useTransform(scrollYProgress, [0, 1], [12, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.965, 1]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[1060px] px-1 pt-4 pb-2"
      style={{ perspective: "1200px" }}
    >
      <p className="text-center text-xs font-medium text-[#2c2e26] mb-3 select-none">
        Illustrative dashboard preview · sample data
      </p>

      <motion.div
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
        {/* Luminous frosted glass window directly over the global landscape */}
        <div
          className="rounded-[26px] border border-white/85 p-2 sm:p-3.5"
          style={{
            background: "rgba(255, 255, 255, 0.42)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            boxShadow:
              "0 30px 70px -22px rgba(23, 24, 21, 0.22), inset 0 1px 0 rgba(255,255,255,0.95)",
          }}
        >
          {/* App window */}
          <div className="overflow-hidden rounded-[18px] border border-white/80 bg-[#fcfaf6]/88 text-[#171815] shadow-[0_1px_2px_rgba(23,24,21,0.05)]">
            {/* Top window bar */}
            <div className="flex items-center justify-between border-b border-[#171815]/8 bg-white/60 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#171815]/15" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#171815]/15" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#171815]/15" />
                </div>
                <span className="font-display text-lg font-medium tracking-[-0.04em] text-[#171815]">
                  byteurl
                </span>
                <span className="hidden sm:inline text-[#171815]/20">/</span>
                <span className="hidden sm:inline font-heading text-xs font-medium text-[#4a4d44]">
                  Overview
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/90 px-2.5 py-0.5 text-xs font-medium text-[#1f2414]">
                  <span className="size-1.5 rounded-full bg-[#8cc600]" />
                  Cache healthy
                </span>
                <div className="rounded-full border border-[#171815]/10 bg-white/75 px-3 py-1 text-xs text-[#3f4238] font-medium">
                  Last 7 days
                </div>
              </div>
            </div>

            {/* Inner shell: compact sidebar + main content */}
            <div className="grid grid-cols-1 md:grid-cols-[176px_1fr]">
              {/* Decorative mini sidebar */}
              <div className="hidden md:flex flex-col justify-between border-r border-[#171815]/8 bg-white/40 p-3.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 rounded-xl bg-[#171815] px-3 py-2 text-xs font-medium text-[#f5efe6] shadow-2xs">
                    <LayoutDashboard size={14} strokeWidth={1.6} className="text-[#a3e635]" />
                    <span>Overview</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#4a4d44]">
                    <Link2 size={14} strokeWidth={1.5} />
                    <span>Links</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#4a4d44]">
                    <BarChart2 size={14} strokeWidth={1.5} />
                    <span>Analytics</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#4a4d44]">
                    <Clock size={14} strokeWidth={1.5} />
                    <span>Expirations</span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#171815]/8 bg-white/75 p-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#171815]">Link quota</span>
                    <span className="font-mono text-[#4a4d44] tabular-nums">42/100</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#171815]/8">
                    <div className="h-full w-[42%] rounded-full bg-[#8cc600]" />
                  </div>
                </div>
              </div>

              {/* Main workspace preview */}
              <div className="p-4 sm:p-5 space-y-4">
                {/* KPI stat blocks */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#171815]/8 bg-white/75 p-3.5">
                    <p className="text-xs font-medium text-[#4a4d44]">
                      Total clicks
                    </p>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="font-heading text-2xl font-bold tracking-tight text-[#171815] tabular-nums">
                        12,480
                      </span>
                      <span className="rounded-full bg-[#e7eece] px-2 py-0.5 text-xs font-semibold text-[#4a6900] tabular-nums">
                        +12.4%
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#171815]/8 bg-white/75 p-3.5">
                    <p className="text-xs font-medium text-[#4a4d44]">
                      Active links
                    </p>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="font-heading text-2xl font-bold tracking-tight text-[#171815] tabular-nums">
                        42
                      </span>
                      <span className="text-xs font-medium text-[#4a4d44] tabular-nums">
                        of 100
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#171815]/8 bg-white/75 p-3.5">
                    <p className="text-xs font-medium text-[#4a4d44]">
                      Raw IPs stored
                    </p>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="font-heading text-2xl font-bold tracking-tight text-[#171815] tabular-nums">
                        0
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4a6900]">
                        <ShieldCheck size={13} strokeWidth={1.75} />
                        Privacy-first
                      </span>
                    </div>
                  </div>
                </div>

                {/* Chart + Links split */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  {/* Line chart */}
                  <div className="rounded-xl border border-[#171815]/8 bg-white/75 p-4 lg:col-span-7">
                    <div className="flex items-center justify-between pb-2">
                      <p className="text-xs font-semibold text-[#171815]">
                        Click activity
                      </p>
                      <span className="text-xs text-[#4a4d44]">
                        7-day UTC trend
                      </span>
                    </div>
                    <div className="w-full pt-1">
                      <svg
                        viewBox="0 0 500 155"
                        className="h-32 sm:h-36 w-full overflow-visible"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <linearGradient
                            id="heroChartGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#8CC600" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#8CC600" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {/* Horizontal grid lines */}
                        <line x1="0" y1="28" x2="500" y2="28" stroke="#171815" strokeOpacity="0.08" strokeDasharray="3 4" />
                        <line x1="0" y1="74" x2="500" y2="74" stroke="#171815" strokeOpacity="0.08" strokeDasharray="3 4" />
                        <line x1="0" y1="120" x2="500" y2="120" stroke="#171815" strokeOpacity="0.08" strokeDasharray="3 4" />
                        {/* Area fill */}
                        <motion.path
                          d="M 10 112 C 60 100, 95 76, 150 88 C 205 100, 235 58, 290 54 C 345 50, 365 64, 410 38 C 445 18, 468 28, 490 20 L 490 140 L 10 140 Z"
                          fill="url(#heroChartGradient)"
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        />
                        {/* Animated main curve */}
                        <motion.path
                          d="M 10 112 C 60 100, 95 76, 150 88 C 205 100, 235 58, 290 54 C 345 50, 365 64, 410 38 C 445 18, 468 28, 490 20"
                          stroke="#7FB800"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.15, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        />
                        {/* Anchor dots */}
                        <circle cx="150" cy="88" r="3" fill="#FFFFFF" stroke="#7FB800" strokeWidth="2" />
                        <circle cx="290" cy="54" r="3" fill="#FFFFFF" stroke="#7FB800" strokeWidth="2" />
                        <circle cx="410" cy="38" r="3" fill="#FFFFFF" stroke="#7FB800" strokeWidth="2" />
                        <circle cx="490" cy="20" r="8" fill="#8CC600" fillOpacity="0.22" />
                        <circle cx="490" cy="20" r="4" fill="#7FB800" />
                      </svg>
                      <div className="flex justify-between pt-1 text-xs text-[#4a4d44]">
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

                  {/* Top links table card */}
                  <div className="rounded-xl border border-[#171815]/8 bg-white/75 p-4 lg:col-span-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold text-[#171815]">
                        Recent links
                      </p>
                      <span className="text-xs text-[#4a4d44] font-mono">
                        365d retention
                      </span>
                    </div>
                    <div className="space-y-3">
                      {SAMPLE_LINKS.map((item) => (
                        <div key={item.code} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <span className="font-mono font-medium text-[#171815] block truncate">
                                {shortDomain}/{item.code}
                              </span>
                              <span className="text-xs text-[#4a4d44] block truncate">
                                {item.dest}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono text-xs font-semibold text-[#171815] tabular-nums">
                                {item.clicks}
                              </span>
                              <span
                                className={
                                  item.tone === "amber"
                                    ? "rounded-full bg-[var(--amber-tint)] px-2 py-0.5 text-xs font-medium text-[var(--amber-text)]"
                                    : "rounded-full bg-[#e7eece] px-2 py-0.5 text-xs font-medium text-[#4a6900]"
                                }
                              >
                                {item.status}
                              </span>
                            </div>
                          </div>
                          <div className="h-1 w-full rounded-full bg-[#171815]/8">
                            <div
                              className={
                                item.tone === "amber"
                                  ? "h-full rounded-full bg-[var(--amber)]"
                                  : "h-full rounded-full bg-[#8cc600]"
                              }
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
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

