"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "./copy-button";
import { StatusBadge } from "./status-badge";
import { RowActions } from "./row-actions";

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function LinksCards({
  links,
  workspaceId,
  role,
  onSuccess,
  selectedIds = [],
  onToggleOne,
}) {
  return (
    <div className="space-y-3">
      {links.map((link) => (
        <article
          key={link.id}
          className="border-border bg-card rounded-xl border p-4 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <div className="pt-1">
              <Checkbox
                checked={selectedIds.includes(link.id)}
                onCheckedChange={() => onToggleOne?.(link.id)}
                aria-label={`Select ${link.alias}`}
              />
            </div>
            <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Link
                    className="text-olive truncate font-medium hover:underline"
                    href={`${siteConfig.routes.links}/${link.id}`}
                  >
                    {buildShortUrl(link.alias)}
                  </Link>
                  <CopyButton alias={link.alias} />
                </div>
                <p
                  className="text-muted-foreground mt-1 truncate text-xs"
                  title={link.destination}
                >
                  {link.destination}
                </p>
              </div>
              <RowActions
                link={link}
                workspaceId={workspaceId}
                role={role}
                onSuccess={onSuccess}
              />
            </div>
          </div>

          <div className="border-border/60 mt-3 flex items-center justify-between border-t pt-3 text-xs">
            <StatusBadge status={link.status} />
            <time
              dateTime={link.createdAt}
              className="text-muted-foreground text-xs"
            >
              {formatDate(link.createdAt)}
            </time>
          </div>
        </article>
      ))}
    </div>
  );
}
