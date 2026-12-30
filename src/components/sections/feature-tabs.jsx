"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart2,
  Sliders,
  Route,
  ShieldCheck,
  FileSpreadsheet,
  Tags,
  Play,
  Pause,
  Check,
  Lock,
  Clock,
  Zap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { siteConfig, isFeatureEnabled } from "@/config/site";
import { getShortDisplayHost } from "@/lib/links/shortUrl";
import { cn } from "@/lib/cn";
import { SectionHeader } from "@/components/layout/section";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { groupShipStatus } from "@/lib/groupShipStatus";
import { Reveal } from "@/components/layout/reveal";

const AUTO_ADVANCE_MS = 4500;

const ICON_MAP = {
  BarChart2,
  Sliders,
  Route,
  ShieldCheck,
  FileSpreadsheet,
  Tags,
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

const TABS = siteConfig.featureTabs || [];
const TAB_GROUP_STATUS = groupShipStatus(TABS);

export function FeatureTabs() {
  const tabs = TABS;
  const prefersReducedMotion = usePrefersReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [cycleKey, setCycleKey] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);

  const containerRef = useRef(null);
  const tabScrollRef = useRef(null);
  const activeTabObj = tabs[activeIndex] ?? tabs[0];
  const activeTab = activeTabObj?.id ?? "analytics";

  // IntersectionObserver to run auto-advance whenever section is visible
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries[0].isIntersecting);
      },
      { threshold: 0.08 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // document.visibilityState detection
  useEffect(() => {
    function onVisibilityChange() {
      setIsDocumentVisible(document.visibilityState === "visible");
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // Keep the active tab scrolled horizontally inside the tab strip on mobile
  useEffect(() => {
    const scroller = tabScrollRef.current;
    const activeEl = scroller?.querySelector(`#tab-${activeTab}`);
    if (!scroller || !activeEl) return;
    const targetLeft =
      activeEl.offsetLeft - scroller.clientWidth / 2 + activeEl.clientWidth / 2;
    scroller.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activeTab, prefersReducedMotion]);

  const goToIndex = useCallback(
    (nextIdx) => {
      if (tabs.length <= 1) return;
      const wrapped = ((nextIdx % tabs.length) + tabs.length) % tabs.length;
      setDirection(wrapped >= activeIndex ? 1 : -1);
      setActiveIndex(wrapped);
      setCycleKey((k) => k + 1);
    },
    [activeIndex, tabs.length]
  );

  const advanceNext = useCallback(() => {
    if (tabs.length <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % tabs.length);
    setCycleKey((k) => k + 1);
  }, [tabs.length]);

  const advancePrev = useCallback(() => {
    if (tabs.length <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + tabs.length) % tabs.length);
    setCycleKey((k) => k + 1);
  }, [tabs.length]);

  // Clicking any tab slides to it and cleanly restarts the timer
  const handleUserSelect = useCallback(
    (value) => {
      const idx = tabs.findIndex((t) => t.id === value);
      if (idx === -1) return;
      goToIndex(idx);
    },
    [tabs, goToIndex]
  );

  const toggleManualPause = () => {
    setIsManuallyPaused((prev) => !prev);
  };

  const canRunTour = !prefersReducedMotion && tabs.length > 1;
  const isAutoAdvancing =
    canRunTour &&
    !isManuallyPaused &&
    !isHovered &&
    !isFocused &&
    isInViewport &&
    isDocumentVisible;

  return (
    <section
      id="features"
      ref={containerRef}
      onFocus={() => setIsFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-24"
    >
      <Reveal>
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <SectionHeader
            eyebrow="Platform"
            title="One link. Every"
            accent="insight."
            align="left"
            className="mb-4 md:mb-6 mx-0 text-left"
          />

          <div className="mb-4 md:mb-6 flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            {TAB_GROUP_STATUS === "all" && (
              <p className="text-xs text-[#2c2e26] mr-2">
                These features are being built and will roll out in phases.
              </p>
            )}

            <span className="font-mono text-xs font-medium text-[#2c2e26] tabular-nums rounded-full border border-white/80 bg-white/60 backdrop-blur-md px-3 py-2">
              {String(activeIndex + 1).padStart(2, "0")} / {String(tabs.length).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={advancePrev}
              aria-label="Previous feature"
              className="flex size-10 items-center justify-center rounded-full border border-white/80 bg-white/70 text-[#171815] backdrop-blur-md transition-all hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
            >
              <ChevronLeft aria-hidden="true" size={16} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={advanceNext}
              aria-label="Next feature"
              className="flex size-10 items-center justify-center rounded-full bg-[#171815] text-[#a3e635] shadow-sm transition-all hover:bg-[#2a2d24] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
            >
              <ChevronRight aria-hidden="true" size={16} strokeWidth={1.75} />
            </button>

            {canRunTour && (
              <button
                type="button"
                onClick={toggleManualPause}
                aria-pressed={isManuallyPaused}
                aria-label={
                  isManuallyPaused
                    ? "Resume auto-sliding feature tabs"
                    : "Pause auto-sliding feature tabs"
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/80 bg-white/70 backdrop-blur-md px-3.5 text-xs font-medium text-[#171815] hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
              >
                {isManuallyPaused ? (
                  <>
                    <Play aria-hidden="true" size={13} strokeWidth={1.75} />
                    <span>Auto-play</span>
                  </>
                ) : (
                  <>
                    <Pause aria-hidden="true" size={13} strokeWidth={1.75} />
                    <span>Pause</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      <Tabs
        value={activeTab}
        onValueChange={handleUserSelect}
        className="mt-4 w-full"
      >
        <div
          className="relative rounded-2xl border border-white/80 bg-white/55 backdrop-blur-xl p-1.5 shadow-[0_12px_36px_-18px_rgba(23,24,21,0.16)]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            ref={tabScrollRef}
            className="overflow-x-auto overflow-y-hidden scrollbar-none [mask-image:linear-gradient(to_right,black_calc(100%-36px),transparent)] md:[mask-image:none]"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <TabsList
              variant="line"
              className="flex w-full min-w-max md:min-w-0 justify-start gap-1 p-0"
            >
            {tabs.map((tab) => {
              const Icon = ICON_MAP[tab.icon] || BarChart2;
              const isSelected = activeTab === tab.id;
              const isEnabled = isFeatureEnabled(tab.featureFlag);

              return (
                <TabsTrigger
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  value={tab.id}
                  className={cn(
                    "relative flex min-h-12 flex-1 flex-col items-start gap-1.5 rounded-xl px-4 py-2.5 text-left transition-colors after:hidden cursor-pointer",
                    isSelected
                      ? "text-[#171815] opacity-100"
                      : "opacity-70 hover:opacity-100"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="feature-tab-active-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl bg-white/90 shadow-xs border border-white"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 360, damping: 32 }
                      }
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-2">
                    <Icon
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.6}
                      className={cn(
                        isSelected ? "text-[#6c9c00]" : "text-[#4a4d44]"
                      )}
                    />
                    <span className="font-sans text-xs font-semibold uppercase tracking-wider text-[#171815]">
                      {tab.label}
                    </span>
                    {!isEnabled && TAB_GROUP_STATUS === "mixed" && (
                      <Badge variant="secondary" className="text-xs bg-white/85 text-[#3f4238]">
                        Soon
                      </Badge>
                    )}
                  </div>

                  {/* GPU-composited lime countdown bar */}
                  <div
                    aria-hidden="true"
                    className="relative z-10 mt-1 h-1 w-full overflow-hidden rounded-full bg-[#171815]/10"
                  >
                    {isSelected && canRunTour ? (
                      <div
                        key={`${tab.id}-${cycleKey}`}
                        onAnimationEnd={advanceNext}
                        className="h-full w-full origin-left rounded-full bg-[#8cc600]"
                        style={{
                          animation: `progress-fill ${AUTO_ADVANCE_MS}ms linear forwards`,
                          animationPlayState: isAutoAdvancing ? "running" : "paused",
                        }}
                      />
                    ) : (
                      <div
                        className="h-full w-full origin-left rounded-full bg-[#8cc600] transition-transform duration-200"
                        style={{ transform: isSelected ? "scaleX(1)" : "scaleX(0)" }}
                      />
                    )}
                  </div>
                </TabsTrigger>
              );
            })}
          </TabsList>
          </div>
        </div>

        {/* Sliding window viewport */}
        <div
          className="relative mt-6 overflow-hidden rounded-[24px] border border-white/85 bg-[#fcfaf6]/74 backdrop-blur-xl shadow-[0_24px_60px_-22px_rgba(23,24,21,0.18)] min-h-[360px]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            {activeTabObj && (
              <motion.div
                key={activeTabObj.id}
                role="tabpanel"
                id={`panel-${activeTabObj.id}`}
                aria-labelledby={`tab-${activeTabObj.id}`}
                custom={direction}
                variants={{
                  enter: (dir) =>
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: dir > 0 ? 56 : -56 },
                  center: { opacity: 1, x: 0 },
                  exit: (dir) =>
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: dir > 0 ? -56 : 56 },
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={
                  prefersReducedMotion
                    ? { duration: 0.12 }
                    : { duration: 0.36, ease: [0.16, 1, 0.3, 1] }
                }
                className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12 lg:gap-12 lg:p-10"
              >
                {/* Left column: benefit copy and bullets */}
                <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#e7eece] px-3 py-1 text-xs font-medium text-[#1f2414]">
                        {activeTabObj.label}
                      </span>
                      {!isFeatureEnabled(activeTabObj.featureFlag) && (
                        <Badge variant="secondary" className="text-xs bg-white/85 text-[#3f4238]">
                          Coming soon
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#171815] sm:text-3xl">
                      {activeTabObj.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#3b3d35]">
                      {activeTabObj.description}
                    </p>
                  </div>

                  <ul className="space-y-3 pt-2">
                    {activeTabObj.bullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-[#171815] sm:text-sm"
                      >
                        <span className="mt-0.5 rounded-full bg-[#e7eece] p-1 text-[#4a6900]">
                          <Check
                            aria-hidden="true"
                            size={13}
                            strokeWidth={2}
                          />
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right column: decorative preview card */}
                <div className="lg:col-span-7">
                  <TabPreview previewKey={activeTabObj.preview} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Tabs>
      </Reveal>
    </section>
  );
}

function TabPreview({ previewKey }) {
  const shortDomain = getShortDisplayHost();

  switch (previewKey) {
    case "analytics":
      return (
        <div
          aria-hidden="true"
          className="rounded-xl border border-border bg-secondary/30 p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Visitor traffic · Past 7 days
            </span>
            <span className="rounded bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
              {shortDomain}/launch
            </span>
          </div>
          <p className="mb-3 text-xs text-muted-foreground italic">Illustrative data</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Total clicks</p>
              <p className="font-display text-xl text-foreground tabular-nums">1,420</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Unique visitors</p>
              <p className="font-display text-xl text-foreground tabular-nums">980</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Top country</p>
              <p className="font-display text-xl text-foreground tabular-nums">US (45%)</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground">
                7-day click curve
              </p>
              <span className="font-mono text-xs text-olive tabular-nums">+14.2%</span>
            </div>
            <svg viewBox="0 0 360 72" className="h-16 w-full" fill="none">
              <defs>
                <linearGradient id="tabSparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5A5E33" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#5A5E33" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="18" x2="360" y2="18" stroke="#E3DAD1" strokeDasharray="3 3" />
              <line x1="0" y1="44" x2="360" y2="44" stroke="#E3DAD1" strokeDasharray="3 3" />
              <path
                d="M 4 56 C 48 48, 72 34, 118 40 C 164 46, 196 22, 244 26 C 292 30, 318 14, 356 10 L 356 68 L 4 68 Z"
                fill="url(#tabSparkGrad)"
              />
              <path
                d="M 4 56 C 48 48, 72 34, 118 40 C 164 46, 196 22, 244 26 C 292 30, 318 14, 356 10"
                stroke="#7FB800"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="356" cy="10" r="4" fill="#8CC600" />
            </svg>
          </div>
        </div>
      );

    case "qr-controls":
      return (
        <div
          aria-hidden="true"
          className="rounded-xl border border-border bg-secondary/30 p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Access controls
            </span>
            <span className="rounded bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
              {shortDomain}/promo
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card p-4 text-center">
              {/* Sharp SVG QR Code Graphic */}
              <div className="flex size-24 items-center justify-center rounded-lg bg-white p-2 shadow-2xs border border-border/60">
                <svg
                  viewBox="0 0 80 80"
                  className="size-full fill-foreground"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Top-left position pattern */}
                  <rect x="5" y="5" width="22" height="22" rx="2" fill="#242424" />
                  <rect x="9" y="9" width="14" height="14" rx="1" fill="#FFFFFF" />
                  <rect x="13" y="13" width="6" height="6" rx="0.5" fill="#242424" />
                  {/* Top-right position pattern */}
                  <rect x="53" y="5" width="22" height="22" rx="2" fill="#242424" />
                  <rect x="57" y="9" width="14" height="14" rx="1" fill="#FFFFFF" />
                  <rect x="61" y="13" width="6" height="6" rx="0.5" fill="#242424" />
                  {/* Bottom-left position pattern */}
                  <rect x="5" y="53" width="22" height="22" rx="2" fill="#242424" />
                  <rect x="9" y="57" width="14" height="14" rx="1" fill="#FFFFFF" />
                  <rect x="13" y="61" width="6" height="6" rx="0.5" fill="#242424" />
                  {/* Matrix modules */}
                  <rect x="33" y="7" width="5" height="5" />
                  <rect x="42" y="7" width="5" height="5" />
                  <rect x="33" y="16" width="5" height="5" />
                  <rect x="38" y="21" width="5" height="5" />
                  <rect x="7" y="33" width="5" height="5" />
                  <rect x="16" y="33" width="5" height="5" />
                  <rect x="23" y="38" width="5" height="5" />
                  <rect x="33" y="33" width="14" height="14" rx="1" fill="#5A5E33" />
                  <rect x="53" y="33" width="5" height="5" />
                  <rect x="62" y="33" width="5" height="5" />
                  <rect x="68" y="38" width="5" height="5" />
                  <rect x="33" y="53" width="5" height="5" />
                  <rect x="42" y="58" width="5" height="5" />
                  <rect x="38" y="68" width="5" height="5" />
                  <rect x="53" y="53" width="5" height="5" />
                  <rect x="68" y="53" width="5" height="5" />
                  <rect x="58" y="63" width="8" height="5" />
                  <rect x="68" y="68" width="5" height="5" />
                </svg>
              </div>
              <p className="mt-2 text-xs font-medium text-foreground">
                Touchless QR scan
              </p>
            </div>
            <div className="flex flex-col justify-center space-y-2 rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-xs">
                <Lock size={14} className="text-olive" />
                <span className="font-medium text-foreground">Password protected</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Clock size={14} className="text-amber" />
                <span className="font-medium text-foreground">Expires in 7 days</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Zap size={14} className="text-olive" />
                <span className="font-medium text-foreground">One-time redirect</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "routing":
      return (
        <div
          aria-hidden="true"
          className="rounded-xl border border-border bg-secondary/30 p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Traffic routing rules
            </span>
            <span className="rounded bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
              {shortDomain}/app
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border bg-card p-2.5">
              <span className="font-medium text-foreground">iOS visitors</span>
              <span className="text-muted-foreground font-mono">→ App Store</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-card p-2.5">
              <span className="font-medium text-foreground">India visitors</span>
              <span className="text-muted-foreground font-mono">→ /in</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-card p-2.5">
              <span className="font-medium text-foreground">Fallback traffic</span>
              <span className="text-muted-foreground font-mono">→ /global</span>
            </div>
          </div>
          {/* Traffic split bar */}
          <div className="mt-4 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-muted-foreground font-medium">A/B Split Test</span>
              <span className="font-mono text-muted-foreground text-xs tabular-nums">60% / 40%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-secondary overflow-hidden flex">
              <div className="h-full bg-olive rounded-l-full" style={{ width: "60%" }} />
              <div className="h-full bg-amber rounded-r-full" style={{ width: "40%" }} />
            </div>
          </div>
        </div>
      );

    case "safety":
      return (
        <div
          aria-hidden="true"
          className="rounded-xl border border-border bg-secondary/30 p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Destination scans
            </span>
            <span className="rounded-full bg-success-tint px-2.5 py-0.5 text-xs text-success-text font-medium border border-success/20 inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-success" />
              <span>3 verified</span>
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border bg-card p-2.5">
              <span className="font-mono text-muted-foreground">
                docs.example.test/v1
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-success-tint px-2 py-0.5 text-xs font-medium text-success-text">
                <span className="size-1 rounded-full bg-success" />
                Safe
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-card p-2.5">
              <span className="font-mono text-muted-foreground">
                status.example.test
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-success-tint px-2 py-0.5 text-xs font-medium text-success-text">
                <span className="size-1 rounded-full bg-success" />
                Safe
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-card p-2.5">
              <span className="font-mono text-muted-foreground">
                beta.example.test/signup
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-amber-tint px-2 py-0.5 text-xs font-medium text-amber-text">
                <span className="size-1 rounded-full bg-amber animate-pulse" />
                Scanning
              </span>
            </div>
          </div>
        </div>
      );

    case "bulk-utm":
      return (
        <div
          aria-hidden="true"
          className="rounded-xl border border-border bg-secondary/30 p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Batch CSV import
            </span>
            <span className="rounded bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
              campaigns.csv
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="pb-1">Alias</th>
                  <th className="pb-1">Source</th>
                  <th className="pb-1">Campaign</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-foreground">
                <tr>
                  <td className="py-1.5">fall-26</td>
                  <td className="py-1.5">newsletter</td>
                  <td className="py-1.5">fall-launch</td>
                </tr>
                <tr>
                  <td className="py-1.5">partner</td>
                  <td className="py-1.5">affiliate</td>
                  <td className="py-1.5">fall-launch</td>
                </tr>
                <tr>
                  <td className="py-1.5">social</td>
                  <td className="py-1.5">x-profile</td>
                  <td className="py-1.5">evergreen</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      );

    case "campaigns":
    default:
      return (
        <div
          aria-hidden="true"
          className="rounded-xl border border-border bg-secondary/30 p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Campaign groups
            </span>
            <span className="rounded bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
              8 links organized
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="font-medium text-foreground">Autumn Launch 2026</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                  #product
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                  #q4-release
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                  #announcement
                </span>
              </div>
            </div>
          </div>
        </div>
      );
  }
}
