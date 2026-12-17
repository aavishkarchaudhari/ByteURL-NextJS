"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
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
} from "lucide-react";
import { siteConfig, isFeatureEnabled } from "@/config/site";
import { getShortDisplayHost } from "@/lib/links/shortUrl";
import { cn } from "@/lib/cn";
import { SectionHeader } from "@/components/layout/section";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { groupShipStatus } from "@/lib/groupShipStatus";
import { Reveal } from "@/components/layout/reveal";

const AUTO_ADVANCE_MS = 6000;
const TICK_INTERVAL_MS = 50;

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

  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "analytics");
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPermanentlyStopped, setIsPermanentlyStopped] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);

  const containerRef = useRef(null);

  // IntersectionObserver to only run auto-advance when in viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsInViewport(entry.isIntersecting);
      },
      { threshold: 0.2 }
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

  // Auto-advance timer
  useEffect(() => {
    if (
      prefersReducedMotion ||
      isPermanentlyStopped ||
      isManuallyPaused ||
      isHovered ||
      isFocused ||
      !isInViewport ||
      !isDocumentVisible ||
      tabs.length <= 1
    ) {
      return;
    }

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (TICK_INTERVAL_MS / AUTO_ADVANCE_MS) * 100;
        if (next >= 100) {
          setActiveTab((currentId) => {
            const currentIndex = tabs.findIndex((t) => t.id === currentId);
            const nextIndex = (currentIndex + 1) % tabs.length;
            return tabs[nextIndex]?.id ?? currentId;
          });
          return 0;
        }
        return next;
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [
    prefersReducedMotion,
    isPermanentlyStopped,
    isManuallyPaused,
    isHovered,
    isFocused,
    isInViewport,
    isDocumentVisible,
    tabs,
  ]);

  // When user selects a tab through any method, stop permanently
  const handleUserSelect = useCallback((value) => {
    setActiveTab(value);
    setIsPermanentlyStopped(true);
    setProgress(0);
  }, []);

  const toggleManualPause = () => {
    setIsManuallyPaused((prev) => !prev);
  };

  const isAutoAdvancing =
    !prefersReducedMotion &&
    !isPermanentlyStopped &&
    !isManuallyPaused &&
    !isHovered &&
    !isFocused &&
    isInViewport &&
    isDocumentVisible;

  return (
    <section
      id="features"
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-24"
    >
      <Reveal>
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row md:items-end">
        <SectionHeader eyebrow="Platform" title="One link. Every insight." />

        {/* Group-level note when every feature is unshipped */}
        {TAB_GROUP_STATUS === "all" && (
          <p className="text-xs text-[#5E5E5E] mb-2 text-right">
            These features are being built and will roll out in phases.
          </p>
        )}

        {!prefersReducedMotion && !isPermanentlyStopped && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleManualPause}
            aria-pressed={isManuallyPaused}
            aria-label={
              isManuallyPaused
                ? "Resume auto-advance of feature tabs"
                : "Pause auto-advance of feature tabs"
            }
            className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-xl text-xs"
          >
            {isManuallyPaused ? (
              <>
                <Play aria-hidden="true" size={15} strokeWidth={1.5} />
                <span>Resume tour</span>
              </>
            ) : (
              <>
                <Pause aria-hidden="true" size={15} strokeWidth={1.5} />
                <span>Pause tour</span>
              </>
            )}
          </Button>
        )}
      </div>

      <Tabs
        value={activeTab}
        onValueChange={handleUserSelect}
        className="mt-6 w-full"
      >
        <div className="relative border-border/60 border-t border-b pb-1">
          <div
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
                  value={tab.id}
                  className={cn(
                    "relative flex min-h-11 flex-1 flex-col items-start gap-1.5 rounded-none border-r border-border/60 px-4 py-3 text-left transition-opacity",
                    isSelected ? "opacity-100" : "opacity-50 hover:opacity-80"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.5}
                      className={cn(
                        isSelected ? "text-olive" : "text-muted-foreground"
                      )}
                    />
                    <span className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground">
                      {tab.label}
                    </span>
                    {!isEnabled && TAB_GROUP_STATUS === "mixed" && (
                      <Badge variant="secondary" className="text-xs">
                        Soon
                      </Badge>
                    )}
                  </div>

                  {/* 6px tall progress bar fill on 8% track */}
                  <div
                    aria-hidden="true"
                    className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-amber-tint"
                  >
                    <div
                      className={cn(
                        "h-full rounded-full bg-amber",
                        prefersReducedMotion ? "transition-none" : "transition-all"
                      )}
                      style={{
                        width: isSelected
                          ? isAutoAdvancing
                            ? `${progress}%`
                            : "100%"
                          : "0%",
                      }}
                    />
                  </div>
                </TabsTrigger>
              );
            })}
          </TabsList>
          </div>
        </div>

        {/* Stacked CSS Grid: all panels occupy col-start-1 row-start-1 to eliminate layout shift */}
        <div className="grid grid-cols-1 grid-rows-1 pt-8">
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            const isEnabled = isFeatureEnabled(tab.featureFlag);

            return (
              <div
                key={tab.id}
                role="tabpanel"
                id={`panel-${tab.id}`}
                aria-labelledby={`tab-${tab.id}`}
                className={cn(
                  "col-start-1 row-start-1 grid grid-cols-1 gap-8 rounded-2xl border border-border bg-card p-6 shadow-sm lg:grid-cols-12 lg:gap-12 lg:p-10",
                  prefersReducedMotion
                    ? isSelected
                      ? "opacity-100 z-10 pointer-events-auto"
                      : "opacity-0 z-0 pointer-events-none invisible"
                    : cn(
                        "transition-opacity duration-300",
                        isSelected
                          ? "opacity-100 z-10 pointer-events-auto"
                          : "opacity-0 z-0 pointer-events-none invisible"
                      )
                )}
                aria-hidden={!isSelected}
              >
                {/* Left column: benefit copy and bullets */}
                <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-foreground">
                        {tab.label}
                      </span>
                      {!isEnabled && (
                        <Badge variant="secondary" className="text-xs">
                          Coming soon
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-display text-2xl text-foreground sm:text-3xl">
                      {tab.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {tab.description}
                    </p>
                  </div>

                  <ul className="space-y-3 pt-2">
                    {tab.bullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-foreground sm:text-sm"
                      >
                        <span className="mt-0.5 rounded-full bg-success-tint p-1 text-success-text">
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

                {/* Right column: small decorative preview card */}
                <div className="lg:col-span-7">
                  <TabPreview previewKey={tab.preview} />
                </div>
              </div>
            );
          })}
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
              <p className="font-display text-xl text-foreground">1,420</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Unique visitors</p>
              <p className="font-display text-xl text-foreground">980</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Top country</p>
              <p className="font-display text-xl text-foreground">US (45%)</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-border bg-card p-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Geographic breakdown
            </p>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span>United States</span>
                <span className="font-mono text-muted-foreground">45%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary">
                <div className="h-full rounded-full bg-olive" style={{ width: "45%" }} />
              </div>
              <div className="flex items-center justify-between pt-1">
                <span>United Kingdom</span>
                <span className="font-mono text-muted-foreground">22%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary">
                <div className="h-full rounded-full bg-olive" style={{ width: "22%" }} />
              </div>
            </div>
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
