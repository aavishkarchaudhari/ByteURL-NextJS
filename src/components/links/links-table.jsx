"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { StatusBadge } from "./status-badge";
import { RowActions } from "./row-actions";

export function LinksTable({
  links,
  workspaceId,
  role,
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
        <caption className="sr-only">Links in the current workspace</caption>
        <thead className="border-border bg-secondary/50 text-muted-foreground border-b text-[11px] font-semibold tracking-wider uppercase">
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
            <th className="px-4 py-3.5">Clicks</th>
            <th className="px-4 py-3.5">Tags</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {links.map((link) => (
            <tr
              className="hover:bg-secondary/25 transition-colors duration-150"
              key={link.id}
            >
              <td className="w-12 px-4 py-3.5">
                <Checkbox
                  checked={selectedIds.includes(link.id)}
                  onCheckedChange={() => onToggleOne?.(link.id)}
                  aria-label={`Select ${link.alias}`}
                />
              </td>
              <td className="px-4 py-3.5">
                <Link
                  className="font-mono text-olive font-medium hover:underline text-sm tracking-tight"
                  href={`${siteConfig.routes.links}/${link.id}`}
                >
                  {buildShortUrl(link.alias)}
                </Link>
                {link.title && (
                  <p className="text-muted-foreground text-xs truncate max-w-[220px] mt-0.5 font-sans">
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
              <td className="px-4 py-3.5 text-muted-foreground font-mono text-xs tabular-nums">
                {!siteConfig.features.analytics ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger
                        type="button"
                        aria-label="Available with analytics"
                        className="cursor-default select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded px-1.5 py-0.5 bg-secondary/50 text-[11px]"
                      >
                        -
                      </TooltipTrigger>
                      <TooltipContent>
                        Available with analytics
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <span>{link.clicks ?? 0}</span>
                )}
              </td>
              <td className="text-muted-foreground px-4 py-3.5 text-xs">
                {link.tags && link.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {link.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-secondary/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted-foreground/60 text-xs">-</span>
                )}
              </td>
              <td className="px-4 py-3.5">
                <StatusBadge status={link.status} />
              </td>
              <td className="px-4 py-3.5 text-right">
                <div className="flex justify-end">
                  <RowActions
                    link={link}
                    workspaceId={workspaceId}
                    role={role}
                    onSuccess={onSuccess}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
