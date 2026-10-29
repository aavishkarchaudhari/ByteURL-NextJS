"use client";

import { Search } from "lucide-react";

export function LinksToolbar({ query, onQueryChange }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="relative sm:col-span-2">
        <span className="sr-only">Search links</span>
        <Search
          aria-hidden="true"
          className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
          size={18}
          strokeWidth={1.5}
        />
        <input
          className="border-input bg-card h-11 w-full rounded-lg border py-2 pr-3 pl-10 text-sm"
          value={query.search}
          onChange={(event) =>
            onQueryChange({ search: event.target.value, page: "1" })
          }
          placeholder="Search alias, destination, or title"
        />
      </label>
      <select
        aria-label="Link status"
        className="border-input bg-card h-11 rounded-lg border px-3 text-sm"
        value={query.status}
        onChange={(event) =>
          onQueryChange({ status: event.target.value, page: "1" })
        }
      >
        <option value="all">All</option>
        <option value="active">Active</option>
        <option value="archived">Archived</option>
      </select>
      <select
        aria-label="Sort links"
        className="border-input bg-card h-11 rounded-lg border px-3 text-sm sm:col-start-3"
        value={query.sort}
        onChange={(event) =>
          onQueryChange({ sort: event.target.value, page: "1" })
        }
      >
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="alias">Alias A to Z</option>
      </select>
    </div>
  );
}
