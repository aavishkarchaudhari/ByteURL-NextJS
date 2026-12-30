"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses", dot: null },
  { value: "ACTIVE", label: "Active only", dot: "bg-[#8cc600]" },
  { value: "DISABLED", label: "Disabled only", dot: "bg-[#171815]/35" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Sort: Newest" },
  { value: "oldest", label: "Sort: Oldest" },
  { value: "title", label: "Sort: Title A-Z" },
  { value: "status", label: "Sort: Status" },
];

export function LinksToolbar({ query, onQueryChange }) {
  const searchRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== "/") return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      const tagName = target?.tagName ? target.tagName.toUpperCase() : "";
      if (
        target?.isContentEditable ||
        tagName === "INPUT" ||
        tagName === "TEXTAREA" ||
        tagName === "SELECT"
      ) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const currentStatus =
    STATUS_OPTIONS.find((opt) => opt.value === query.status) ?? STATUS_OPTIONS[0];
  const currentSort =
    SORT_OPTIONS.find((opt) => opt.value === query.sort) ?? SORT_OPTIONS[0];

  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-4">
      <label className="relative sm:col-span-2">
        <span className="sr-only">Search links</span>
        <Search
          aria-hidden="true"
          className="text-[#5c5f55] absolute top-1/2 left-4 -translate-y-1/2 pointer-events-none"
          size={17}
          strokeWidth={1.6}
        />
        <input
          ref={searchRef}
          className="border-white/85 bg-[#fcfaf6]/82 backdrop-blur-md h-11 w-full rounded-full border py-2 pr-10 pl-11 text-sm text-[#171815] placeholder:text-[#686b61] transition-all duration-150 outline-none focus-visible:border-[#8cc600]/80 focus-visible:ring-2 focus-visible:ring-[#8cc600]/20 shadow-[0_8px_24px_-14px_rgba(23,24,21,0.14)]"
          value={query.search}
          onChange={(event) =>
            onQueryChange({ search: event.target.value, page: "1" })
          }
          placeholder="Search short code, destination, or title"
        />
        {query.search ? (
          <button
            type="button"
            onClick={() => {
              onQueryChange({ search: "", page: "1" });
              searchRef.current?.focus();
            }}
            aria-label="Clear search"
            className="text-[#5c5f55] hover:text-[#171815] absolute top-1/2 right-2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full hover:bg-[#171815]/6 transition-colors cursor-pointer"
          >
            <X aria-hidden="true" size={15} strokeWidth={1.75} />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden sm:inline-flex items-center justify-center rounded-md border border-[#171815]/10 bg-white/75 px-1.5 py-0.5 font-mono text-xs text-[#5c5f55] absolute top-1/2 right-3 -translate-y-1/2 pointer-events-none"
          >
            /
          </kbd>
        )}
      </label>

      <div className="sm:col-span-1">
        <Select
          value={query.status}
          onValueChange={(value) => {
            if (value) onQueryChange({ status: value, page: "1" });
          }}
        >
          <SelectTrigger
            aria-label="Link status"
            className="h-11 data-[size=default]:h-11 w-full rounded-full border-white/85 bg-[#fcfaf6]/82 px-4 text-sm font-medium text-[#171815] backdrop-blur-md shadow-[0_8px_24px_-14px_rgba(23,24,21,0.14)] transition-colors hover:bg-white/95 focus-visible:border-[#8cc600]/80 focus-visible:ring-2 focus-visible:ring-[#8cc600]/20 cursor-pointer"
          >
            <SelectValue>
              <span className="inline-flex items-center gap-2 truncate">
                {currentStatus.dot && (
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rounded-full ${currentStatus.dot}`}
                  />
                )}
                <span>{currentStatus.label}</span>
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="start" sideOffset={6} alignItemWithTrigger={false}>
            {STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                <span className="inline-flex items-center gap-2">
                  {opt.dot ? (
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${opt.dot}`}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full border border-[#171815]/25"
                    />
                  )}
                  <span>{opt.label}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="sm:col-span-1">
        <Select
          value={query.sort}
          onValueChange={(value) => {
            if (value) onQueryChange({ sort: value, page: "1" });
          }}
        >
          <SelectTrigger
            aria-label="Sort links"
            className="h-11 data-[size=default]:h-11 w-full rounded-full border-white/85 bg-[#fcfaf6]/82 px-4 text-sm font-medium text-[#171815] backdrop-blur-md shadow-[0_8px_24px_-14px_rgba(23,24,21,0.14)] transition-colors hover:bg-white/95 focus-visible:border-[#8cc600]/80 focus-visible:ring-2 focus-visible:ring-[#8cc600]/20 cursor-pointer"
          >
            <SelectValue>{currentSort.label}</SelectValue>
          </SelectTrigger>
          <SelectContent align="end" sideOffset={6} alignItemWithTrigger={false}>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
