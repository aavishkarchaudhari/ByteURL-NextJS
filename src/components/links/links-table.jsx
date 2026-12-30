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
    <div className="border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl overflow-hidden rounded-[22px] border shadow-[0_18px_45px_-20px_rgba(23,24,21,0.14)]">
      <table className="w-full table-fixed text-left text-sm">
        <caption className="sr-only">Your short links</caption>
        <thead className="border-[#171815]/8 bg-white/55 text-[#4a4d44] border-b text-xs font-semibold tracking-wider uppercase">
          <tr>
            <th className="w-10 pl-4 pr-1 py-3.5">
              <Checkbox
                checked={isAllSelected}
                indeterminate={isIndeterminate}
                onCheckedChange={onToggleAll}
                aria-label="Select all links on this page"
              />
            </th>
            <th className="w-[33%] px-2.5 py-3.5">Short link</th>
            <th className="px-2.5 py-3.5">Destination</th>
            <th className="w-[108px] px-2.5 py-3.5">Created</th>
            <th className="w-[92px] px-2.5 py-3.5">Status</th>
            <th className="w-[88px] px-2.5 py-3.5">Analytics</th>
            <th className="w-12 pl-1 pr-3 py-3.5 text-right">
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
                <td className="w-10 pl-4 pr-1 py-3.5">
                  <Checkbox
                    checked={selectedIds.includes(link.id)}
                    onCheckedChange={() => onToggleOne?.(link.id)}
                    aria-label={`Select ${link.code}`}
                  />
                </td>
                <td className="px-2.5 py-3.5">
                  <div className="flex min-w-0 items-center gap-1">
                    <Link
                      className="min-w-0 truncate font-mono text-olive font-medium hover:underline text-[13px] tracking-tight"
                      href={`${siteConfig.routes.links}/${link.id}`}
                      title={shortUrl}
                    >
                      {shortUrl}
                    </Link>
                    <div className="shrink-0">
                      <CopyButton link={link} />
                    </div>
                  </div>
                  {link.title && (
                    <p className="text-muted-foreground text-xs truncate mt-0.5 font-sans">
                      {link.title}
                    </p>
                  )}
                </td>
                <td
                  className="px-2.5 py-3.5 text-xs text-muted-foreground font-sans"
                  title={link.destination}
                >
                  <span className="block truncate">{link.destination}</span>
                </td>
                <td className="px-2.5 py-3.5 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                  {formatShortDate(link.createdAt)}
                </td>
                <td className="px-2.5 py-3.5">
                  <StatusBadge status={link.status} isExpired={link.isExpired} />
                </td>
                <td className="px-2.5 py-3.5">
                  <Link
                    href={`${siteConfig.routes.links}/${link.id}#analytics`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-secondary/40 px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors whitespace-nowrap"
                  >
                    <BarChart2 aria-hidden="true" size={13} className="text-olive shrink-0" />
                    <span>Clicks</span>
                  </Link>
                </td>
                <td className="pl-1 pr-3 py-3.5 text-right">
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
