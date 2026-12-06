"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MoreHorizontal,
  Copy,
  ExternalLink,
  BarChart2,
  Ban,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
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

export function RowActions({ link, onSuccess }) {
  const [isPending, setIsPending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const shortUrl = buildShortUrl(link);
  const isActive = link.status === "ACTIVE";

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(shortUrl);
      toast.success("Short link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  }

  async function handleToggleStatus() {
    setIsPending(true);
    try {
      if (isActive) {
        await linkService.disableLink(link.id);
        toast.success("Link disabled");
      } else {
        await linkService.enableLink(link.id);
        toast.success("Link enabled");
      }
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsPending(false);
    }
  }

  async function handleDelete(event) {
    event.preventDefault();
    setIsDeleting(true);
    try {
      await linkService.deleteLink(link.id);
      toast.success("Link deleted");
      setDeleteOpen(false);
      onSuccess?.();
      document.getElementById("links-heading")?.focus();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${link.code}`}
          disabled={isPending}
          className="hover:bg-secondary flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          <MoreHorizontal aria-hidden="true" size={17} strokeWidth={1.5} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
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
                aria-label={`Open destination for ${link.code} in a new tab`}
                className="flex w-full items-center gap-2"
              />
            }
          >
            <ExternalLink aria-hidden="true" size={15} strokeWidth={1.5} />
            <span>Open destination</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            render={
              <Link
                href={`${siteConfig.routes.links}/${link.id}`}
                className="flex w-full items-center gap-2"
              />
            }
          >
            <BarChart2 aria-hidden="true" size={15} strokeWidth={1.5} />
            <span>Edit &amp; analytics</span>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handleToggleStatus}>
            {isActive ? (
              <>
                <Ban aria-hidden="true" size={15} strokeWidth={1.5} />
                <span>Disable</span>
              </>
            ) : (
              <>
                <RotateCcw aria-hidden="true" size={15} strokeWidth={1.5} />
                <span>Enable</span>
              </>
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 aria-hidden="true" size={15} strokeWidth={1.5} />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete link</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete /{link.code}? Its short code
              remains reserved and this cannot be undone.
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
