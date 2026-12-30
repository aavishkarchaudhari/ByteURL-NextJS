"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Link2, Plus, RotateCcw } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { useLinks } from "@/hooks/use-links";
import { LinkUsageMeter } from "./link-usage-meter";
import { LinksToolbar } from "./links-toolbar";
import { LinksTable } from "./links-table";
import { LinksCards } from "./links-cards";
import { LinkListSkeleton } from "./link-list-skeleton";
import { LinkPagination } from "./link-pagination";
import { SelectionBar } from "./selection-bar";
import { useBulkSelect } from "@/hooks/use-bulk-select";

const CreateLinkDialog = dynamic(
  () => import("./create-link-dialog").then((mod) => mod.CreateLinkDialog),
  { ssr: false }
);

export function LinksList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const wantsCreate = searchParams.get("create") === "1";
  const [createDialogOpen, setCreateDialogOpen] = useState(wantsCreate);
  const [hasOpenedCreateDialog, setHasOpenedCreateDialog] = useState(wantsCreate);
  const [prevWantsCreate, setPrevWantsCreate] = useState(wantsCreate);
  if (wantsCreate !== prevWantsCreate) {
    setPrevWantsCreate(wantsCreate);
    if (wantsCreate) {
      setHasOpenedCreateDialog(true);
      setCreateDialogOpen(true);
    }
  }

  const openCreateDialog = useCallback(() => {
    setHasOpenedCreateDialog(true);
    setCreateDialogOpen(true);
  }, []);

  const handleCreateDialogOpenChange = useCallback(
    (nextOpen) => {
      setCreateDialogOpen(nextOpen);
      if (!nextOpen && (searchParams.has("create") || searchParams.has("url"))) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("create");
        params.delete("url");
        router.replace(`${pathname}${params.size ? `?${params}` : ""}`);
      }
    },
    [pathname, router, searchParams]
  );

  const query = useMemo(() => {
    const rawStatus = searchParams.get("status");
    const upperStatus = rawStatus ? rawStatus.toUpperCase() : "ALL";
    const status =
      upperStatus === "ACTIVE" || upperStatus === "DISABLED"
        ? upperStatus
        : "all";

    const rawSort = searchParams.get("sort");
    const sort = ["newest", "oldest", "title", "status"].includes(rawSort)
      ? rawSort
      : "newest";

    const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const page =
      Number.isInteger(rawPage) && rawPage > 0 ? String(rawPage) : "1";

    return {
      search: searchParams.get("search") ?? "",
      status,
      sort,
      page,
    };
  }, [searchParams]);

  const { data, error, isLoading, refetch } = useLinks(query);
  const limit = siteConfig.linkRules.maxPerUser ?? 100;

  const bulkSelect = useBulkSelect(data?.items ?? []);
  const { clearSelection } = bulkSelect;

  useEffect(() => {
    clearSelection();
  }, [query.page, query.search, query.status, query.sort, clearSelection]);

  const updateQuery = useCallback(
    (changes) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(changes).forEach(([key, value]) => {
        if (
          !value ||
          value === "newest" ||
          (key === "status" && value === "all") ||
          (key === "page" && value === "1")
        ) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      router.replace(`${pathname}${params.size ? `?${params}` : ""}`);
    },
    [pathname, router, searchParams]
  );

  const [prevQuerySearch, setPrevQuerySearch] = useState(query.search);
  if (prevQuerySearch !== query.search) {
    setPrevQuerySearch(query.search);
    setSearch(query.search);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== query.search) updateQuery({ search, page: "1" });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, query.search, updateQuery]);

  const hasFilters =
    Boolean(query.search) ||
    query.status !== "all" ||
    query.sort !== "newest";

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-3 py-1 text-xs font-medium text-[#1f2414] backdrop-blur-sm">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#8cc600]" />
            Link management
          </span>
          <h1
            id="links-heading"
            tabIndex={-1}
            className="font-display text-4xl sm:text-[42px] font-medium tracking-[-0.035em] text-[#171815] outline-none"
          >
            Your <em className="italic font-normal text-[#72a300]">links.</em>
          </h1>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#171815] px-5 text-sm font-medium text-[#f5efe6] shadow-[0_10px_24px_-10px_rgba(23,24,21,0.5)] hover:bg-[#262920] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
          onClick={openCreateDialog}
        >
          <Plus aria-hidden="true" size={16} strokeWidth={2} className="text-[#a3e635]" />
          Create link
        </button>
      </div>

      <div className="mb-6">
        <LinkUsageMeter used={data?.totalCount ?? 0} limit={limit} />
      </div>

      <LinksToolbar
        query={{ ...query, search }}
        onQueryChange={(changes) => {
          if ("search" in changes) setSearch(changes.search);
          else updateQuery(changes);
        }}
      />

      {hasFilters && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {query.search && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-foreground">
              Search: <strong className="font-medium">{query.search}</strong>
            </span>
          )}
          {query.status !== "all" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-foreground">
              Status: <strong className="font-medium">{query.status === "ACTIVE" ? "Active" : "Disabled"}</strong>
            </span>
          )}
          {query.sort !== "newest" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-foreground">
              Sort: <strong className="font-medium">{query.sort}</strong>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setSearch("");
              router.replace(pathname);
            }}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium text-olive hover:underline cursor-pointer"
          >
            <RotateCcw aria-hidden="true" size={12} strokeWidth={1.75} />
            Reset
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="mt-6">
          <LinkListSkeleton />
        </div>
      ) : error ? (
        <div className="border-danger/30 bg-danger-tint mt-6 rounded-xl border p-5">
          <p className="font-medium text-danger-text">
            {getErrorMessage(error)}
          </p>
          {getUserFacingReferenceId(error) && (
            <p className="text-muted-foreground mt-1 text-xs font-mono">
              Reference: {getUserFacingReferenceId(error)}
            </p>
          )}
          <button
            className="border-border bg-card mt-4 min-h-11 rounded-lg border px-3 text-sm"
            onClick={refetch}
          >
            Retry
          </button>
        </div>
      ) : data?.items.length ? (
        <>
          {bulkSelect.selectedIds.length > 0 && (
            <div className="mt-4">
              <SelectionBar
                selectedIds={bulkSelect.selectedIds}
                onClearSelection={bulkSelect.clearSelection}
                setSelectedIds={bulkSelect.setSelectedIds}
                onSuccess={refetch}
              />
            </div>
          )}
          <div className="mt-6">
            <div className="hidden lg:block">
              <LinksTable
                links={data.items}
                onSuccess={refetch}
                selectedIds={bulkSelect.selectedIds}
                onToggleOne={bulkSelect.toggleOne}
                onToggleAll={bulkSelect.toggleAll}
                isAllSelected={bulkSelect.isAllSelected}
                isIndeterminate={bulkSelect.isIndeterminate}
              />
            </div>
            <div className="lg:hidden">
              <LinksCards
                links={data.items}
                onSuccess={refetch}
                selectedIds={bulkSelect.selectedIds}
                onToggleOne={bulkSelect.toggleOne}
              />
            </div>
          </div>
          <LinkPagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={(page) => updateQuery({ page: String(page) })}
          />
        </>
      ) : (
        <div className="border-border mt-6 rounded-xl border border-dashed p-10 text-center">
          <Link2
            aria-hidden="true"
            className="text-olive mx-auto mb-3"
            size={28}
            strokeWidth={1.5}
          />
          <h2 className="font-heading text-xl">
            {hasFilters ? "No links match these filters" : "No links yet"}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            {hasFilters
              ? "Try clearing the filters to see your links."
              : "Create a short link to see it here."}
          </p>
          {hasFilters ? (
            <button
              className="border-border mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm"
              onClick={() => {
                setSearch("");
                router.replace(pathname);
              }}
            >
              <RotateCcw aria-hidden="true" size={16} strokeWidth={1.5} />
              Clear filters
            </button>
          ) : null}
        </div>
      )}

      {hasOpenedCreateDialog && (
        <CreateLinkDialog
          open={createDialogOpen}
          onOpenChange={handleCreateDialogOpenChange}
          currentUsed={data?.totalCount ?? 0}
          initialDestination={searchParams.get("url") ?? ""}
          onSuccess={refetch}
        />
      )}
    </section>
  );
}
