"use client";

import { useState } from "react";
import { Archive, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { can } from "@/config/permissions";
import { linkService } from "@/lib/links/linkService";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function SelectionBar({
  selectedIds,
  onClearSelection,
  setSelectedIds,
  workspaceId,
  role,
  onSuccess,
}) {
  const [isArchiving, setIsArchiving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const canArchive = can(role, "links.archive");
  const canDelete = can(role, "links.delete");
  const count = selectedIds.length;

  if (count === 0) return null;

  const handleBulkArchive = async () => {
    if (!workspaceId || count === 0 || isArchiving) return;
    setIsArchiving(true);
    try {
      const res = await linkService.bulkArchive(workspaceId, selectedIds);
      const results = Array.isArray(res) ? res : res?.results ?? [];
      const succeeded = results.filter((item) => item.success);
      const failed = results.filter((item) => !item.success);

      if (failed.length === 0) {
        toast.success(
          `${succeeded.length} ${succeeded.length === 1 ? "link" : "links"} archived`
        );
        onClearSelection();
      } else if (succeeded.length === 0) {
        toast.error(
          `Failed to archive ${failed.length} ${failed.length === 1 ? "link" : "links"}`
        );
        setSelectedIds(failed.map((item) => item.id));
      } else {
        toast(`${succeeded.length} archived, ${failed.length} failed`);
        setSelectedIds(failed.map((item) => item.id));
      }
      onSuccess?.();
    } catch (err) {
      const message = getErrorMessage(err?.code, err?.correlationId);
      const ref = err?.correlationId ? ` (Reference: ${err.correlationId})` : "";
      toast.error(`${message}${ref}`);
    } finally {
      setIsArchiving(false);
    }
  };

  const handleBulkDelete = async () => {
    if (!workspaceId || count === 0 || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await linkService.bulkDelete(workspaceId, selectedIds);
      const results = Array.isArray(res) ? res : res?.results ?? [];
      const succeeded = results.filter((item) => item.success);
      const failed = results.filter((item) => !item.success);

      if (failed.length === 0) {
        toast.success(
          `${succeeded.length} ${succeeded.length === 1 ? "link" : "links"} deleted`
        );
        onClearSelection();
      } else if (succeeded.length === 0) {
        toast.error(
          `Failed to delete ${failed.length} ${failed.length === 1 ? "link" : "links"}`
        );
        setSelectedIds(failed.map((item) => item.id));
      } else {
        toast(`${succeeded.length} deleted, ${failed.length} failed`);
        setSelectedIds(failed.map((item) => item.id));
      }
      setDeleteDialogOpen(false);
      onSuccess?.();
    } catch (err) {
      const message = getErrorMessage(err?.code, err?.correlationId);
      const ref = err?.correlationId ? ` (Reference: ${err.correlationId})` : "";
      toast.error(`${message}${ref}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <aside
        aria-label="Bulk actions"
        className="sticky top-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/95 p-3 shadow-md backdrop-blur"
      >
        <div className="flex items-center gap-3">
          <span
            aria-live="polite"
            className="text-sm font-medium text-foreground"
          >
            {count} {count === 1 ? "link" : "links"} selected
          </span>
          <Button
            type="button"
            variant="ghost"
            onClick={onClearSelection}
            className="min-h-11 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear selection
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleBulkArchive}
            disabled={isArchiving || !canArchive}
            title={
              !canArchive
                ? "You do not have permission to archive links."
                : undefined
            }
            className="min-h-11 inline-flex items-center gap-2 text-xs"
          >
            {isArchiving ? (
              <Loader2
                aria-hidden="true"
                size={14}
                strokeWidth={1.5}
                className="animate-spin"
              />
            ) : (
              <Archive aria-hidden="true" size={14} strokeWidth={1.5} />
            )}
            <span>Archive selected</span>
            {!canArchive && (
              <span className="text-muted-foreground text-[10px]">
                (No permission)
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={isDeleting || !canDelete}
            title={
              !canDelete
                ? "Only Owner and Admin can delete links."
                : undefined
            }
            className="min-h-11 inline-flex items-center gap-2 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
          >
            {isDeleting ? (
              <Loader2
                aria-hidden="true"
                size={14}
                strokeWidth={1.5}
                className="animate-spin"
              />
            ) : (
              <Trash2 aria-hidden="true" size={14} strokeWidth={1.5} />
            )}
            <span>Delete selected</span>
            {!canDelete && (
              <span className="text-muted-foreground text-[10px]">
                (No permission)
              </span>
            )}
          </Button>
        </div>
      </aside>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete selected links</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {count}{" "}
              {count === 1 ? "link" : "links"}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={handleBulkDelete}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

