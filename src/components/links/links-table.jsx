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
    <div className="border-border bg-card overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">Links in the current workspace</caption>
        <thead className="border-border bg-secondary/40 text-muted-foreground border-b text-xs">
          <tr>
            <th className="w-12 px-4 py-3">
              <Checkbox
                checked={isAllSelected}
                indeterminate={isIndeterminate}
                onCheckedChange={onToggleAll}
                aria-label="Select all links on this page"
              />
            </th>
            <th className="px-4 py-3 font-medium">Short link</th>
            <th className="px-4 py-3 font-medium">Destination</th>
            <th className="px-4 py-3 font-medium">Clicks</th>
            <th className="px-4 py-3 font-medium">Tags</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => (
            <tr className="border-border border-b last:border-0" key={link.id}>
              <td className="w-12 px-4 py-4">
                <Checkbox
                  checked={selectedIds.includes(link.id)}
                  onCheckedChange={() => onToggleOne?.(link.id)}
                  aria-label={`Select ${link.alias}`}
                />
              </td>
              <td className="px-4 py-4">
                <Link
                  className="text-olive font-medium hover:underline"
                  href={`${siteConfig.routes.links}/${link.id}`}
                >
                  {buildShortUrl(link.alias)}
                </Link>
              </td>
              <td
                className="max-w-xs truncate px-4 py-4"
                title={link.destination}
              >
                {link.destination}
              </td>
              <td className="px-4 py-4 text-muted-foreground">
                {!siteConfig.features.analytics ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger
                        type="button"
                        aria-label="Available with analytics"
                        className="cursor-default select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded px-1"
                      >
                        -
                      </TooltipTrigger>
                      <TooltipContent>
                        Available with analytics
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : null}
              </td>
              <td className="text-muted-foreground px-4 py-4">
                {link.tags.join(", ") || "None"}
              </td>
              <td className="px-4 py-4">
                <StatusBadge status={link.status} />
              </td>
              <td className="px-4 py-4 text-right">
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
