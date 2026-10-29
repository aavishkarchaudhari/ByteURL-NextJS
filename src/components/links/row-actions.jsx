"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MoreHorizontal,
  Copy,
  ExternalLink,
  Pencil,
  Archive,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { can } from "@/config/permissions";
import { linkService } from "@/lib/links/linkService";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { getErrorMessage } from "@/lib/api/errorMessages";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export function RowActions({ link, workspaceId, role, onSuccess }) {
  const [isPending, setIsPending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const canEdit = can(role, "links.edit");
  const canArchive = can(role, "links.archive");
  const canDelete = can(role, "links.delete");

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(buildShortUrl(link.alias));
      toast.success("Short link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  }

  async function handleArchiveToggle() {
    if (!workspaceId) return;
    setIsPending(true);
    try {
      if (link.status === "active") {
        await linkService.archiveLink(workspaceId, link.id);
        toast.success("Link archived");
      } else {
        await linkService.restoreLink(workspaceId, link.id);
        toast.success("Link restored");
      }
      onSuccess?.();
    } catch (err) {
      const msg = getErrorMessage(err?.code, err?.correlationId);
      toast.error(msg);
    } finally {
      setIsPending(false);
    }
  }

  async function handleDelete(event) {
    event.preventDefault();
    if (!workspaceId) return;
    setIsDeleting(true);
    try {
      await linkService.deleteLink(workspaceId, link.id);
      toast.success("Link deleted");
      setDeleteOpen(false);
      onSuccess?.();
      const heading = document.getElementById("links-heading");
      heading?.focus();
    } catch (err) {
      const msg = getErrorMessage(err?.code, err?.correlationId);
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${link.alias}`}
          disabled={isPending}
          className="hover:bg-secondary flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          <MoreHorizontal aria-hidden="true" size={17} strokeWidth={1.5} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleCopy}>
            <Copy aria-hidden="true" size={15} strokeWidth={1.5} />
            <span>Copy short link</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            render={
              <a
                href={link.destination}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label={`Open destination for ${link.alias} in a new tab`}
                className="flex w-full items-center gap-2"
              />
            }
          >
            <ExternalLink aria-hidden="true" size={15} strokeWidth={1.5} />
            <span>Open destination</span>
          </DropdownMenuItem>

          {canEdit && (
            <DropdownMenuItem
              render={
                <Link
                  href={`${siteConfig.routes.links}/${link.id}`}
                  className="flex w-full items-center gap-2"
                />
              }
            >
              <Pencil aria-hidden="true" size={15} strokeWidth={1.5} />
              <span>Edit</span>
            </DropdownMenuItem>
          )}

          {canArchive && (
            <DropdownMenuItem onClick={handleArchiveToggle}>
              {link.status === "active" ? (
                <>
                  <Archive aria-hidden="true" size={15} strokeWidth={1.5} />
                  <span>Archive</span>
                </>
              ) : (
                <>
                  <RotateCcw aria-hidden="true" size={15} strokeWidth={1.5} />
                  <span>Restore</span>
                </>
              )}
            </DropdownMenuItem>
          )}

          {canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 aria-hidden="true" size={15} strokeWidth={1.5} />
                <span>Delete</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete link</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {link.alias}? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              className="w-24 justify-center"
              onClick={handleDelete}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
