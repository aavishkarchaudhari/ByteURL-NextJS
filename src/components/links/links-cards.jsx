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
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function LinksCards({
  links,
  onSuccess,
  selectedIds = [],
  onToggleOne,
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {links.map((link) => {
        const shortUrl = buildShortUrl(link);
        return (
          <article
            key={link.id}
            className="border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl rounded-[20px] border p-4 shadow-[0_12px_32px_-16px_rgba(23,24,21,0.14)] transition-all duration-150 hover:bg-[#fcfaf6]/88"
          >
            <div className="flex items-start gap-3">
              <div className="pt-1">
                <Checkbox
                  checked={selectedIds.includes(link.id)}
                  onCheckedChange={() => onToggleOne?.(link.id)}
                  aria-label={`Select ${link.code}`}
                />
              </div>
              <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Link
                      className="font-mono text-olive font-medium hover:underline text-sm tracking-tight truncate max-w-[220px]"
                      href={`${siteConfig.routes.links}/${link.id}`}
                    >
                      {shortUrl}
                    </Link>
                    <CopyButton link={link} />
                  </div>
                  {link.title && (
                    <p className="text-foreground text-xs font-medium truncate mt-0.5">
                      {link.title}
                    </p>
                  )}
                  <p
                    className="text-muted-foreground mt-1 truncate text-xs font-sans"
                    title={link.destination}
                  >
                    {link.destination}
                  </p>
                </div>
                <div className="shrink-0">
                  <RowActions link={link} onSuccess={onSuccess} />
                </div>
              </div>
            </div>

            <div className="border-border/60 mt-3.5 flex items-center justify-between border-t pt-3 text-xs">
              <StatusBadge status={link.status} isExpired={link.isExpired} />
              <div className="flex items-center gap-3">
                <Link
                  href={`${siteConfig.routes.links}/${link.id}#analytics`}
                  className="text-xs font-medium text-olive hover:underline"
                >
                  Analytics
                </Link>
                <time
                  dateTime={link.createdAt}
                  className="text-muted-foreground text-xs tabular-nums"
                >
                  {formatDate(link.createdAt)}
                </time>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
