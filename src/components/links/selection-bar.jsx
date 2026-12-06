"use client";

import { useState } from "react";
import { Ban, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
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
  onSuccess,
}) {
  const [isDisabling, setIsDisabling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const count = selectedIds.length;
  if (count === 0) return null;

  const handleBulkDisable = async () => {
    if (count === 0 || isDisabling) return;
    setIsDisabling(true);
    try {
      const res = await linkService.bulkDisable(selectedIds);
      const results = Array.isArray(res) ? res : res?.results ?? [];
      const succeeded = results.filter((item) => item.success);
      const failed = results.filter((item) => !item.success);

      if (failed.length === 0) {
        toast.success(
          `${succeeded.length} ${succeeded.length === 1 ? "link" : "links"} disabled`
        );
        onClearSelection();
      } else if (succeeded.length === 0) {
        toast.error(
          `Failed to disable ${failed.length} ${failed.length === 1 ? "link" : "links"}`
        );
        setSelectedIds(failed.map((item) => item.id));
      } else {
        toast(`${succeeded.length} disabled, ${failed.length} failed`);
        setSelectedIds(failed.map((item) => item.id));
      }
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDisabling(false);
    }
  };

  const handleBulkDelete = async () => {
    if (count === 0 || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await linkService.bulkDelete(selectedIds);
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
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <aside
        aria-label="Bulk actions"
        className="sticky top-20 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/95 p-3 shadow-md backdrop-blur"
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
            onClick={handleBulkDisable}
            disabled={isDisabling}
            className="min-h-11 inline-flex items-center gap-2 text-xs"
          >
            {isDisabling ? (
              <Loader2
                aria-hidden="true"
                size={14}
                strokeWidth={1.5}
                className="animate-spin"
              />
            ) : (
              <Ban aria-hidden="true" size={14} strokeWidth={1.5} />
            )}
            <span>Disable selected</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={isDeleting}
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
