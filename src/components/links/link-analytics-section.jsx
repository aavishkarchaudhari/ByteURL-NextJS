"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart2,
  Clock,
  Globe,
  RefreshCw,
} from "lucide-react";
import { analyticsService } from "@/lib/analytics/analyticsService";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const RANGES = [
  { id: "7", label: "7d", days: 7 },
  { id: "30", label: "30d", days: 30 },
  { id: "90", label: "90d", days: 90 },
];

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

const shortDayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatTimestamp(isoString) {
  if (!isoString) return "Never";
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return "–";
  return `${dateTimeFormatter.format(parsed)} UTC`;
}

function formatDayLabel(yyyyMmDd) {
  if (!yyyyMmDd) return "";
  const parsed = new Date(`${yyyyMmDd}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return yyyyMmDd;
  return shortDayFormatter.format(parsed);
}

function getDateRangeParams(daysBack) {
  const toDate = new Date();
  const fromDate = new Date(toDate.getTime() - (daysBack - 1) * 86_400_000);
  return {
    from: fromDate.toISOString().slice(0, 10),
    to: toDate.toISOString().slice(0, 10),
  };
}

export function LinkAnalyticsSection({ linkId }) {
  const [rangeDays, setRangeDays] = useState(30);
  const [totals, setTotals] = useState(null);
  const [history, setHistory] = useState(null);
  const [recent, setRecent] = useState(null);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalyticsBundle = useCallback(async (id, daysCount) => {
    const rangeParams = getDateRangeParams(daysCount);
    const [totalsRes, historyRes, recentRes] = await Promise.all([
      analyticsService.getTotals(id),
      analyticsService.getHistory(id, rangeParams),
      analyticsService.getRecent(id, 20),
    ]);
    return { totalsRes, historyRes, recentRes };
  }, []);

  const loadAnalytics = useCallback(async () => {
    if (!linkId) return;
    setIsLoading(true);
    setError(null);
    try {
      const { totalsRes, historyRes, recentRes } = await fetchAnalyticsBundle(
        linkId,
        rangeDays
      );
      setTotals(totalsRes);
      setHistory(historyRes);
      setRecent(recentRes);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [linkId, rangeDays, fetchAnalyticsBundle]);

  useEffect(() => {
    let isCurrent = true;
    if (!linkId) return undefined;

    fetchAnalyticsBundle(linkId, rangeDays)
      .then(({ totalsRes, historyRes, recentRes }) => {
        if (!isCurrent) return;
        setTotals(totalsRes);
        setHistory(historyRes);
        setRecent(recentRes);
        setError(null);
      })
      .catch((err) => {
        if (isCurrent) setError(err);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [linkId, rangeDays, fetchAnalyticsBundle]);

  const days = useMemo(() => history?.days ?? [], [history]);
  const totalRangeClicks = useMemo(
    () => days.reduce((sum, item) => sum + (Number(item.clicks) || 0), 0),
    [days]
  );
  const maxDayClicks = useMemo(
    () => Math.max(1, ...days.map((item) => Number(item.clicks) || 0)),
    [days]
  );
  const peakDay = useMemo(() => {
    if (!days.length) return null;
    let best = null;
    for (const item of days) {
      const c = Number(item.clicks) || 0;
      if (c > 0 && (!best || c > (Number(best.clicks) || 0))) {
        best = item;
      }
    }
    return best;
  }, [days]);
  const avgPerDay = days.length > 0 ? (totalRangeClicks / days.length).toFixed(1) : "0.0";

  const recentClicks = useMemo(() => recent?.clicks ?? [], [recent]);

  const topReferrers = useMemo(() => {
    if (!recentClicks.length) return [];
    const counts = new Map();
    for (const click of recentClicks) {
      const key = click.referrer?.trim() || "Direct";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / recentClicks.length) * 100),
      }));
  }, [recentClicks]);

  return (
    <section id="analytics" aria-labelledby="analytics-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="analytics-heading"
            className="font-heading text-lg font-medium text-foreground"
          >
            Click analytics
          </h2>
          <p className="text-xs text-muted-foreground">
            Privacy-first click metrics without storing visitor IP addresses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Analytics date range"
            className="inline-flex items-center rounded-lg border border-border bg-secondary/40 p-0.5"
          >
            {RANGES.map((r) => {
              const active = rangeDays === r.days;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    if (rangeDays !== r.days) {
                      setIsLoading(true);
                      setRangeDays(r.days);
                    }
                  }}
                  aria-pressed={active}
                  className={`min-h-8 rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-card text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadAnalytics}
            disabled={isLoading}
            className="min-h-9 gap-1.5 text-xs cursor-pointer"
          >
            <RefreshCw
              aria-hidden="true"
              size={13}
              className={isLoading ? "animate-spin" : undefined}
            />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading analytics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm"
        >
          <p className="font-medium text-destructive">
            {getErrorMessage(error)}
          </p>
          {getUserFacingReferenceId(error) && (
            <p className="mt-1 text-xs font-mono text-muted-foreground">
              Reference: {getUserFacingReferenceId(error)}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Totals KPIs */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-[var(--surface-elevated)] p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total clicks</span>
                <BarChart2 aria-hidden="true" size={14} className="text-olive" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-foreground">
                {(totals?.totalClicks ?? 0).toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-[var(--surface-elevated)] p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Last {rangeDays} days</span>
                <Activity aria-hidden="true" size={14} className="text-olive" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="font-heading text-2xl font-bold tabular-nums text-foreground">
                  {totalRangeClicks.toLocaleString()}
                </p>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {avgPerDay}/day
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-[var(--surface-elevated)] p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>First click</span>
                <Clock aria-hidden="true" size={14} className="text-olive" />
              </div>
              <p className="mt-2 text-xs font-medium text-foreground">
                {formatTimestamp(totals?.firstClickAt)}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-[var(--surface-elevated)] p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Last click</span>
                <Clock aria-hidden="true" size={14} className="text-olive" />
              </div>
              <p className="mt-2 text-xs font-medium text-foreground">
                {formatTimestamp(totals?.lastClickAt)}
              </p>
            </div>
          </div>

          {/* Interactive daily UTC history chart */}
          <div className="rounded-xl border border-border bg-[var(--surface-elevated)] p-5 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-medium text-foreground">
                  Daily clicks (UTC)
                </h3>
                {hoveredDay ? (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs text-foreground tabular-nums">
                    {formatDayLabel(hoveredDay.date)}: {Number(hoveredDay.clicks) || 0}{" "}
                    {(Number(hoveredDay.clicks) || 0) === 1 ? "click" : "clicks"}
                  </span>
                ) : peakDay ? (
                  <span className="rounded-full bg-[var(--amber-tint)] px-2.5 py-0.5 text-xs font-medium text-[var(--amber-text)] tabular-nums">
                    Peak: {formatDayLabel(peakDay.date)} ({peakDay.clicks})
                  </span>
                ) : null}
              </div>
              {history?.from && history?.to && (
                <span className="text-xs text-muted-foreground font-mono">
                  {history.from} to {history.to}
                </span>
              )}
            </div>

            {days.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No daily history available for this window yet.
              </p>
            ) : (
              <div>
                <div className="flex items-end gap-2">
                  <div
                    aria-hidden="true"
                    className="hidden sm:flex h-40 flex-col justify-between pb-0.5 pr-1 text-right font-mono text-xs text-muted-foreground tabular-nums"
                  >
                    <span>{maxDayClicks}</span>
                    <span>0</span>
                  </div>
                  <div
                    className="flex flex-1 h-40 items-end gap-[3px] pt-4 border-b border-border/70"
                    role="img"
                    aria-label={`Daily click chart over the last ${rangeDays} UTC days`}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    {days.map((day) => {
                      const count = Number(day.clicks) || 0;
                      const isPeak = peakDay && day.date === peakDay.date;
                      const isHovered = hoveredDay?.date === day.date;
                      const heightPct =
                        count === 0
                          ? 3
                          : Math.max(10, Math.round((count / maxDayClicks) * 100));
                      return (
                        <button
                          key={day.date}
                          type="button"
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onBlur={() => setHoveredDay(null)}
                          aria-label={`${formatDayLabel(day.date)}: ${count} ${
                            count === 1 ? "click" : "clicks"
                          }`}
                          className="group relative flex-1 flex flex-col items-center justify-end h-full min-w-[3px] focus:outline-none cursor-pointer"
                        >
                          <div
                            className={`w-full rounded-t-[3px] transition-all duration-150 ${
                              isHovered
                                ? "bg-foreground"
                                : isPeak
                                  ? "bg-amber"
                                  : count > 0
                                    ? "bg-olive hover:bg-olive/80"
                                    : "bg-secondary"
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground sm:pl-7">
                  <span>{formatDayLabel(days[0]?.date)}</span>
                  <span>{formatDayLabel(days[days.length - 1]?.date)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Referrers breakdown + Recent clicks */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {topReferrers.length > 0 && (
              <div className="rounded-xl border border-border bg-[var(--surface-elevated)] p-5 shadow-2xs space-y-3 lg:col-span-4">
                <h3 className="text-sm font-medium text-foreground">
                  Recent referrers
                </h3>
                <ul className="space-y-3">
                  {topReferrers.map((ref) => (
                    <li key={ref.name} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-foreground">
                          {ref.name}
                        </span>
                        <span className="font-mono text-muted-foreground tabular-nums shrink-0">
                          {ref.count} ({ref.pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-olive"
                          style={{ width: `${Math.max(4, ref.pct)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div
              className={`rounded-xl border border-border bg-[var(--surface-elevated)] p-5 shadow-2xs space-y-3 ${
                topReferrers.length > 0 ? "lg:col-span-8" : "lg:col-span-12"
              }`}
            >
              <h3 className="text-sm font-medium text-foreground">
                Recent clicks
              </h3>

              {recentClicks.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No clicks recorded yet. Share your short link to see recent
                  visits here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border text-muted-foreground uppercase tracking-wider">
                      <tr>
                        <th className="py-2 pr-4 font-semibold">Time (UTC)</th>
                        <th className="py-2 pr-4 font-semibold">Referrer</th>
                        <th className="py-2 font-semibold">User agent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {recentClicks.map((click, index) => (
                        <tr key={`${click.occurredAt}-${index}`} className="hover:bg-secondary/20 transition-colors">
                          <td className="py-2.5 pr-4 whitespace-nowrap font-mono text-foreground">
                            {formatTimestamp(click.occurredAt)}
                          </td>
                          <td className="py-2.5 pr-4 max-w-[200px] truncate text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5">
                              <Globe aria-hidden="true" size={12} />
                              <span className="truncate">{click.referrer || "Direct"}</span>
                            </span>
                          </td>
                          <td
                            className="py-2.5 max-w-[240px] truncate text-muted-foreground font-mono"
                            title={click.userAgent || ""}
                          >
                            {click.userAgent || "Unknown"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
