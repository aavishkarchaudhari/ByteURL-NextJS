"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { StatusBadge } from "./status-badge";
import { RowActions } from "./row-actions";

export function LinksTable({ links, workspaceId, role, onSuccess }) {
  return (
    <div className="border-border bg-card overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">Links in the current workspace</caption>
        <thead className="border-border bg-secondary/40 text-muted-foreground border-b text-xs">
          <tr>
            <th className="px-4 py-3 font-medium">Short link</th>
            <th className="px-4 py-3 font-medium">Destination</th>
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
