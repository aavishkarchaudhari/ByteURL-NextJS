"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Link2, Plus, RotateCcw } from "lucide-react";
import { siteConfig } from "@/config/site";
import { can } from "@/config/permissions";
import { useWorkspace } from "@/lib/workspaces/workspace-context";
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
  () =>
    import("./create-link-dialog").then((mod) => mod.CreateLinkDialog),
  { ssr: false }
);

export function LinksList() {
  const { currentWorkspace, role } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [createDialogOpen, setCreateDialogOpen] = useState(
    () => searchParams.get("create") === "1"
  );
  const isLinksFeatureEnabled = Boolean(siteConfig.features?.links);
  const canCreate = isLinksFeatureEnabled && can(role, "links.create");
  const query = useMemo(() => {
    const rawStatus = searchParams.get("status");
    const status = ["all", "active", "archived"].includes(rawStatus)
      ? rawStatus
      : "active";
    const rawSort = searchParams.get("sort");
    const sort = ["newest", "oldest", "alias"].includes(rawSort)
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
  const { data, error, isLoading, refetch } = useLinks(
    currentWorkspace?.id,
    query
  );
  const limit = siteConfig.plans.list.find(
    (plan) => plan.id === "free"
  ).activeLinks;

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
          (key === "status" && value === "active")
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
    query.status !== "active" ||
    query.sort !== "newest";

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-olive mb-2 text-xs font-semibold tracking-[0.16em] uppercase">
            Workspace links
          </p>
          <h1 id="links-heading" tabIndex={-1} className="font-display text-4xl outline-none">
            Links
          </h1>
        </div>
        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <button
            type="button"
            className="bg-primary text-primary-foreground inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            disabled={!canCreate}
            onClick={() => setCreateDialogOpen(true)}
          >
            <Plus aria-hidden="true" size={17} strokeWidth={1.5} />
            Create link
          </button>
          {!canCreate && (
            <span className="text-xs text-muted-foreground">
              {!isLinksFeatureEnabled
                ? "Links feature is currently disabled."
                : "Your role has view-only access."}
            </span>
          )}
        </div>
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
      {isLoading ? (
        <div className="mt-6">
          <LinkListSkeleton />
        </div>
      ) : error ? (
        <div className="border-danger/30 bg-danger-tint mt-6 rounded-xl border p-5">
          <p className="font-medium">Could not load links.</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Reference: {error.correlationId ?? "unavailable"}
          </p>
          <button
            className="border-border mt-4 min-h-11 rounded-lg border px-3 text-sm"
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
                workspaceId={currentWorkspace?.id}
                role={role}
                onSuccess={refetch}
              />
            </div>
          )}
          <div className="mt-6">
            <div className="hidden md:block">
              <LinksTable
                links={data.items}
                workspaceId={currentWorkspace?.id}
                role={role}
                onSuccess={refetch}
                selectedIds={bulkSelect.selectedIds}
                onToggleOne={bulkSelect.toggleOne}
                onToggleAll={bulkSelect.toggleAll}
                isAllSelected={bulkSelect.isAllSelected}
                isIndeterminate={bulkSelect.isIndeterminate}
              />
            </div>
            <div className="md:hidden">
              <LinksCards
                links={data.items}
                workspaceId={currentWorkspace?.id}
                role={role}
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
      <CreateLinkDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        workspaceId={currentWorkspace?.id}
        currentUsed={data?.totalCount ?? 0}
        initialDestination={searchParams.get("url") ?? ""}
        onSuccess={refetch}
      />
    </section>
  );
}
