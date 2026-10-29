"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Archive,
  ExternalLink,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { can } from "@/config/permissions";
import { linkService } from "@/lib/links/linkService";
import { editLinkSchema } from "@/lib/validation/link";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "./status-badge";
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

export function EditLinkForm({
  link,
  workspaceId,
  role,
  onSuccess,
  onDirtyChange,
  onDiscardRequest,
}) {
  const router = useRouter();
  const canEdit = can(role, "links.edit");
  const canArchive = can(role, "links.archive");
  const canDelete = can(role, "links.delete");

  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [serverError, setServerError] = useState(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(editLinkSchema),
    defaultValues: {
      destination: link?.destination ?? "",
      title: link?.title ?? "",
    },
  });

  useEffect(() => {
    if (link) {
      reset({
        destination: link.destination ?? "",
        title: link.title ?? "",
      });
    }
  }, [link, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  const onSubmit = async (values) => {
    if (!workspaceId || !link?.id) return;
    setServerError(null);
    try {
      const updated = await linkService.updateLink(workspaceId, link.id, {
        destination: values.destination.trim(),
        title: values.title ? values.title.trim() : "",
      });
      toast.success("Link saved");
      setLiveAnnouncement("Link saved");
      reset({
        destination: updated.destination ?? "",
        title: updated.title ?? "",
      });
      onSuccess?.();
    } catch (err) {
      if (Array.isArray(err?.fieldErrors) && err.fieldErrors.length > 0) {
        err.fieldErrors.forEach(({ field, message }) => {
          if (field === "destination" || field === "title") {
            setError(field, { type: "server", message });
          }
        });
      } else {
        const message = getErrorMessage(err?.code, err?.correlationId);
        setServerError({
          message,
          correlationId: err?.correlationId,
        });
      }
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (onDiscardRequest) {
        onDiscardRequest(() => router.push(siteConfig.routes.links));
      } else {
        router.push(siteConfig.routes.links);
      }
    } else {
      router.push(siteConfig.routes.links);
    }
  };

  const handleDeleteTrigger = () => {
    if (isDirty) {
      if (onDiscardRequest) {
        onDiscardRequest(() => setDeleteOpen(true));
      } else {
        setDeleteOpen(true);
      }
    } else {
      setDeleteOpen(true);
    }
  };

  const handleArchiveToggle = async () => {
    if (!workspaceId || !link?.id) return;
    setIsArchiving(true);
    try {
      if (link.status === "active") {
        await linkService.archiveLink(workspaceId, link.id);
        toast.success("Link archived");
      } else {
        await linkService.restoreLink(workspaceId, link.id);
        toast.success("Link restored");
      }
      setArchiveOpen(false);
      onSuccess?.();
    } catch (err) {
      const message = getErrorMessage(err?.code, err?.correlationId);
      toast.error(message);
    } finally {
      setIsArchiving(false);
    }
  };

  const handleDelete = async (event) => {
    event.preventDefault();
    if (!workspaceId || !link?.id) return;
    setIsDeleting(true);
    try {
      await linkService.deleteLink(workspaceId, link.id);
      toast.success("Link deleted");
      setDeleteOpen(false);
      router.push(siteConfig.routes.links);
    } catch (err) {
      const message = getErrorMessage(err?.code, err?.correlationId);
      toast.error(message);
      setIsDeleting(false);
    }
  };

  if (!canEdit) {
    return (
      <section aria-labelledby="view-only-heading">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="view-only-heading"
              className="font-heading text-lg font-medium text-foreground"
            >
              Link details
            </h2>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
              You have view-only access.
            </span>
          </div>
          <p className="mb-6 text-sm text-muted-foreground">
            You have view-only access.
          </p>
          <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Alias
              </dt>
              <dd className="mt-1 text-sm font-mono text-foreground break-all">
                {link.alias}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Title
              </dt>
              <dd className="mt-1 text-sm text-foreground">
                {link.title || "No title"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Destination URL
              </dt>
              <dd className="mt-1 text-sm text-foreground break-all">
                <a
                  href={link.destination}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  aria-label={`Open destination for ${link.alias} in a new tab`}
                  title={link.destination}
                  className="text-olive hover:underline inline-flex items-center gap-1 break-all"
                >
                  <span>{link.destination}</span>
                  <ExternalLink
                    aria-hidden="true"
                    size={14}
                    strokeWidth={1.5}
                    className="shrink-0"
                  />
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Status
              </dt>
              <dd className="mt-1 text-sm text-foreground">
                <StatusBadge status={link.status} />
              </dd>
            </div>
          </dl>
        </div>
      </section>
    );
  }

  return (
    <>
      <div aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      <section aria-labelledby="edit-link-heading" className="space-y-6">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between border-b border-border/60 pb-4">
            <h2
              id="edit-link-heading"
              className="font-heading text-lg font-medium text-foreground"
            >
              Edit link
            </h2>
            <StatusBadge status={link.status} />
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <p className="font-medium">{serverError.message}</p>
              {serverError.correlationId && (
                <p className="mt-1 text-xs font-mono text-muted-foreground">
                  Reference: {serverError.correlationId}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Alias
            </label>
            <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm font-mono text-muted-foreground select-all">
              {link.alias}
            </div>
            <p className="text-xs text-muted-foreground">
              The alias cannot be changed after creation.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="destination"
              className="text-sm font-medium text-foreground"
            >
              Destination URL
            </label>
            <Input
              id="destination"
              type="url"
              placeholder="https://example.com"
              {...register("destination")}
              aria-invalid={Boolean(errors.destination)}
              aria-describedby={
                errors.destination ? "destination-error" : undefined
              }
              className="h-11"
            />
            {errors.destination && (
              <p
                id="destination-error"
                className="text-xs text-destructive"
              >
                {errors.destination.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="text-sm font-medium text-foreground"
            >
              Title (optional)
            </label>
            <Input
              id="title"
              type="text"
              placeholder="Descriptive title"
              {...register("title")}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
              className="h-11"
            />
            {errors.title && (
              <p id="title-error" className="text-xs text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              type="submit"
              disabled={!isDirty || isSubmitting}
              className="w-32 min-h-11 justify-center"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2
                    aria-hidden="true"
                    size={16}
                    strokeWidth={1.5}
                    className="animate-spin"
                  />
                  <span>Saving...</span>
                </span>
              ) : (
                "Save changes"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="min-h-11"
            >
              Cancel
            </Button>
          </div>
        </form>

        {(canArchive || canDelete) && (
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h3 className="font-heading text-base font-medium text-foreground">
              Actions
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              {canArchive && (
                <>
                  {link.status === "active" ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setArchiveOpen(true)}
                      className="min-h-11 inline-flex items-center gap-2"
                    >
                      <Archive aria-hidden="true" size={16} strokeWidth={1.5} />
                      Archive link
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleArchiveToggle}
                      disabled={isArchiving}
                      className="min-h-11 inline-flex items-center gap-2"
                    >
                      <RotateCcw
                        aria-hidden="true"
                        size={16}
                        strokeWidth={1.5}
                      />
                      Restore link
                    </Button>
                  )}
                </>
              )}

              {canDelete && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDeleteTrigger}
                  className="min-h-11 inline-flex items-center gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                >
                  <Trash2 aria-hidden="true" size={16} strokeWidth={1.5} />
                  Delete link
                </Button>
              )}
            </div>
          </div>
        )}
      </section>

      <AlertDialog open={archiveOpen} onOpenChange={setArchiveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive link</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to archive this link? It will stop
              redirecting until restored.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={isArchiving}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isArchiving}
              onClick={handleArchiveToggle}
            >
              {isArchiving ? "Archiving..." : "Archive"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete link</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {link.alias}? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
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

