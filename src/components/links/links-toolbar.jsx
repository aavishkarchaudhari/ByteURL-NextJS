"use client";

import { Search, ChevronDown } from "lucide-react";

export function LinksToolbar({ query, onQueryChange }) {
  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-4">
      <label className="relative sm:col-span-2">
        <span className="sr-only">Search links</span>
        <Search
          aria-hidden="true"
          className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 pointer-events-none"
          size={18}
          strokeWidth={1.5}
        />
        <input
          className="border-input bg-card h-11 w-full rounded-lg border py-2 pr-3 pl-10 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-150 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 shadow-xs"
          value={query.search}
          onChange={(event) =>
            onQueryChange({ search: event.target.value, page: "1" })
          }
          placeholder="Search short code, destination, or title"
        />
      </label>

      <div className="relative sm:col-span-1">
        <select
          aria-label="Link status"
          className="border-input bg-card h-11 w-full appearance-none rounded-lg border py-2 pr-9 pl-3 text-sm text-foreground transition-all duration-150 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 shadow-xs cursor-pointer"
          value={query.status}
          onChange={(event) =>
            onQueryChange({ status: event.target.value, page: "1" })
          }
        >
          <option value="all">All statuses</option>
          <option value="ACTIVE">Active only</option>
          <option value="DISABLED">Disabled only</option>
        </select>
        <ChevronDown
          aria-hidden="true"
          size={16}
          strokeWidth={1.5}
          className="text-muted-foreground pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
        />
      </div>

      <div className="relative sm:col-span-1">
        <select
          aria-label="Sort links"
          className="border-input bg-card h-11 w-full appearance-none rounded-lg border py-2 pr-9 pl-3 text-sm text-foreground transition-all duration-150 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 shadow-xs cursor-pointer"
          value={query.sort}
          onChange={(event) =>
            onQueryChange({ sort: event.target.value, page: "1" })
          }
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="title">Sort: Title A-Z</option>
          <option value="status">Sort: Status</option>
        </select>
        <ChevronDown
          aria-hidden="true"
          size={16}
          strokeWidth={1.5}
          className="text-muted-foreground pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
        />
      </div>
    </div>
  );
}
