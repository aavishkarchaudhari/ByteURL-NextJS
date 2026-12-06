"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart2,
  Clock,
  Globe,
  RefreshCw,
} from "lucide-react";
import { analyticsService } from "@/lib/analytics/analyticsService";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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
  if (Number.isNaN(parsed.getTime())) return "—";
  return `${dateTimeFormatter.format(parsed)} UTC`;
}

function formatDayLabel(yyyyMmDd) {
  if (!yyyyMmDd) return "";
  const parsed = new Date(`${yyyyMmDd}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return yyyyMmDd;
  return shortDayFormatter.format(parsed);
}

export function LinkAnalyticsSection({ linkId }) {
  const [totals, setTotals] = useState(null);
  const [history, setHistory] = useState(null);
  const [recent, setRecent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalyticsBundle = useCallback(async (id) => {
    const [totalsRes, historyRes, recentRes] = await Promise.all([
      analyticsService.getTotals(id),
      analyticsService.getHistory(id),
      analyticsService.getRecent(id, 20),
    ]);
    return { totalsRes, historyRes, recentRes };
  }, []);

  const loadAnalytics = useCallback(async () => {
    if (!linkId) return;
    setIsLoading(true);
    setError(null);
    try {
      const { totalsRes, historyRes, recentRes } =
        await fetchAnalyticsBundle(linkId);
      setTotals(totalsRes);
      setHistory(historyRes);
      setRecent(recentRes);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [linkId, fetchAnalyticsBundle]);

  useEffect(() => {
    let isCurrent = true;
    if (!linkId) return undefined;

    fetchAnalyticsBundle(linkId)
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
  }, [linkId, fetchAnalyticsBundle]);

  const days = history?.days ?? [];
  const total30DayClicks = days.reduce(
    (sum, item) => sum + (Number(item.clicks) || 0),
    0
  );
  const maxDayClicks = Math.max(
    1,
    ...days.map((item) => Number(item.clicks) || 0)
  );
  const recentClicks = recent?.clicks ?? [];

  return (
    <section id="analytics" aria-labelledby="analytics-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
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

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadAnalytics}
          disabled={isLoading}
          className="min-h-9 gap-1.5 text-xs"
        >
          <RefreshCw
            aria-hidden="true"
            size={13}
            className={isLoading ? "animate-spin" : undefined}
          />
          <span>Refresh</span>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading analytics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-44 rounded-xl" />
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
          {error.correlationId && (
            <p className="mt-1 text-xs font-mono text-muted-foreground">
              Reference: {error.correlationId}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Totals KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total clicks</span>
                <BarChart2 aria-hidden="true" size={14} className="text-olive" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-foreground">
                {(totals?.totalClicks ?? 0).toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Last 30 days</span>
                <Activity aria-hidden="true" size={14} className="text-olive" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-foreground">
                {total30DayClicks.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>First click</span>
                <Clock aria-hidden="true" size={14} className="text-olive" />
              </div>
              <p className="mt-2 text-xs font-medium text-foreground">
                {formatTimestamp(totals?.firstClickAt)}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Last click</span>
                <Clock aria-hidden="true" size={14} className="text-olive" />
              </div>
              <p className="mt-2 text-xs font-medium text-foreground">
                {formatTimestamp(totals?.lastClickAt)}
              </p>
            </div>
          </div>

          {/* 30-day UTC history chart */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-foreground">
                Daily clicks (UTC)
              </h3>
              {history?.from && history?.to && (
                <span className="text-xs text-muted-foreground font-mono">
                  {history.from} to {history.to}
                </span>
              )}
            </div>

            {days.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No daily history available yet.
              </p>
            ) : (
              <div>
                <div
                  className="flex h-36 items-end gap-1 pt-4"
                  role="img"
                  aria-label="Daily click chart over the last 30 UTC days"
                >
                  {days.map((day) => {
                    const count = Number(day.clicks) || 0;
                    const heightPct =
                      count === 0
                        ? 4
                        : Math.max(10, Math.round((count / maxDayClicks) * 100));
                    return (
                      <div
                        key={day.date}
                        title={`${formatDayLabel(day.date)}: ${count} ${
                          count === 1 ? "click" : "clicks"
                        }`}
                        className="group flex-1 flex flex-col items-center justify-end h-full min-w-[4px]"
                      >
                        <div
                          className={`w-full rounded-t-sm transition-all ${
                            count > 0
                              ? "bg-olive hover:bg-olive/80"
                              : "bg-secondary"
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDayLabel(days[0]?.date)}</span>
                  <span>{formatDayLabel(days[days.length - 1]?.date)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Recent click events */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs space-y-3">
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
                      <tr key={`${click.occurredAt}-${index}`}>
                        <td className="py-2.5 pr-4 whitespace-nowrap font-mono text-foreground">
                          {formatTimestamp(click.occurredAt)}
                        </td>
                        <td className="py-2.5 pr-4 max-w-[220px] truncate text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Globe aria-hidden="true" size={12} />
                            <span>{click.referrer || "Direct"}</span>
                          </span>
                        </td>
                        <td
                          className="py-2.5 max-w-[280px] truncate text-muted-foreground font-mono"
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
      )}
    </section>
  );
}
