"use client";

import Link from "next/link";
import { BarChart2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "./copy-button";
import { StatusBadge } from "./status-badge";
import { RowActions } from "./row-actions";

function formatShortDate(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function LinksTable({
  links,
  onSuccess,
  selectedIds = [],
  onToggleOne,
  onToggleAll,
  isAllSelected = false,
  isIndeterminate = false,
}) {
  return (
    <div className="border-border bg-card overflow-x-auto rounded-xl border shadow-2xs">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">Your short links</caption>
        <thead className="border-border bg-secondary/50 text-muted-foreground border-b text-xs font-semibold tracking-wider uppercase">
          <tr>
            <th className="w-12 px-4 py-3.5">
              <Checkbox
                checked={isAllSelected}
                indeterminate={isIndeterminate}
                onCheckedChange={onToggleAll}
                aria-label="Select all links on this page"
              />
            </th>
            <th className="px-4 py-3.5">Short link</th>
            <th className="px-4 py-3.5">Destination</th>
            <th className="px-4 py-3.5">Created</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Analytics</th>
            <th className="px-4 py-3.5 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {links.map((link) => {
            const shortUrl = buildShortUrl(link);
            return (
              <tr
                className="hover:bg-secondary/25 transition-colors duration-150"
                key={link.id}
              >
                <td className="w-12 px-4 py-3.5">
                  <Checkbox
                    checked={selectedIds.includes(link.id)}
                    onCheckedChange={() => onToggleOne?.(link.id)}
                    aria-label={`Select ${link.code}`}
                  />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1">
                    <Link
                      className="font-mono text-olive font-medium hover:underline text-sm tracking-tight"
                      href={`${siteConfig.routes.links}/${link.id}`}
                    >
                      {shortUrl}
                    </Link>
                    <CopyButton link={link} />
                  </div>
                  {link.title && (
                    <p className="text-muted-foreground text-xs truncate max-w-[240px] mt-0.5 font-sans">
                      {link.title}
                    </p>
                  )}
                </td>
                <td
                  className="max-w-xs truncate px-4 py-3.5 text-xs text-muted-foreground font-sans"
                  title={link.destination}
                >
                  {link.destination}
                </td>
                <td className="px-4 py-3.5 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                  {formatShortDate(link.createdAt)}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={link.status} isExpired={link.isExpired} />
                </td>
                <td className="px-4 py-3.5">
                  <Link
                    href={`${siteConfig.routes.links}/${link.id}#analytics`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-secondary/40 px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    <BarChart2 aria-hidden="true" size={13} className="text-olive" />
                    <span>Clicks</span>
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="flex justify-end">
                    <RowActions link={link} onSuccess={onSuccess} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
