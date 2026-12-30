"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ban, Loader2, RotateCcw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { linkService } from "@/lib/links/linkService";
import {
  editLinkSchema,
  toDateTimeLocalValue,
  toIsoUtcOrNull,
} from "@/lib/validation/link";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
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
  onSuccess,
  onDirtyChange,
  onDiscardRequest,
}) {
  const router = useRouter();
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [serverError, setServerError] = useState(null);
  const [disableOpen, setDisableOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(editLinkSchema),
    defaultValues: {
      destination: link?.destination ?? "",
      title: link?.title ?? "",
      expiresAt: toDateTimeLocalValue(link?.expiresAt),
    },
  });

  const expiresAtValue = useWatch({ control, name: "expiresAt", defaultValue: "" });

  useEffect(() => {
    if (link) {
      reset({
        destination: link.destination ?? "",
        title: link.title ?? "",
        expiresAt: toDateTimeLocalValue(link.expiresAt),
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
    if (!link?.id) return;
    setServerError(null);
    try {
      const updated = await linkService.updateLink(link.id, {
        destinationUrl: values.destination.trim(),
        title: values.title ? values.title.trim() : "",
        expiresAt: toIsoUtcOrNull(values.expiresAt),
      });
      toast.success("Link saved");
      setLiveAnnouncement("Link saved");
      reset({
        destination: updated.destination ?? "",
        title: updated.title ?? "",
        expiresAt: toDateTimeLocalValue(updated.expiresAt),
      });
      onSuccess?.();
    } catch (err) {
      if (Array.isArray(err?.fieldErrors) && err.fieldErrors.length > 0) {
        let mapped = false;
        err.fieldErrors.forEach(({ field, message }) => {
          if (field === "destinationUrl" || field === "destination") {
            setError("destination", { type: "server", message });
            mapped = true;
          } else if (field === "title" || field === "expiresAt") {
            setError(field, { type: "server", message });
            mapped = true;
          }
        });
        if (mapped) return;
      }

      setServerError({
        message: getErrorMessage(err),
        correlationId: getUserFacingReferenceId(err),
      });
    }
  };

  const handleCancel = () => {
    if (isDirty && onDiscardRequest) {
      onDiscardRequest(() => router.push(siteConfig.routes.links));
    } else {
      router.push(siteConfig.routes.links);
    }
  };

  const handleDeleteTrigger = () => {
    if (isDirty && onDiscardRequest) {
      onDiscardRequest(() => setDeleteOpen(true));
    } else {
      setDeleteOpen(true);
    }
  };

  const handleStatusToggle = async () => {
    if (!link?.id) return;
    setIsToggling(true);
    try {
      if (link.status === "ACTIVE") {
        await linkService.disableLink(link.id);
        toast.success("Link disabled");
      } else {
        await linkService.enableLink(link.id);
        toast.success("Link enabled");
      }
      setDisableOpen(false);
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async (event) => {
    event.preventDefault();
    if (!link?.id) return;
    setIsDeleting(true);
    try {
      await linkService.deleteLink(link.id);
      toast.success("Link deleted");
      setDeleteOpen(false);
      router.push(siteConfig.routes.links);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setIsDeleting(false);
    }
  };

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
            <StatusBadge status={link.status} isExpired={link.isExpired} />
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
              Short code
            </label>
            <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm font-mono text-muted-foreground select-all">
              {link.code}
            </div>
            <p className="text-xs text-muted-foreground">
              Short codes are generated automatically and cannot be changed.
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
              <p id="destination-error" className="text-xs text-destructive">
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
              maxLength={120}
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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="expiresAt"
                className="text-sm font-medium text-foreground"
              >
                Expiration date &amp; time (optional)
              </label>
              {expiresAtValue && (
                <button
                  type="button"
                  onClick={() =>
                    setValue("expiresAt", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <X aria-hidden="true" size={12} />
                  <span>Clear expiry</span>
                </button>
              )}
            </div>
            <Input
              id="expiresAt"
              type="datetime-local"
              {...register("expiresAt")}
              aria-invalid={Boolean(errors.expiresAt)}
              aria-describedby={errors.expiresAt ? "expiresAt-error" : undefined}
              className="h-11"
            />
            {errors.expiresAt && (
              <p id="expiresAt-error" className="text-xs text-destructive">
                {errors.expiresAt.message}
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

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
          <h3 className="font-heading text-base font-medium text-foreground">
            Link lifecycle
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            {link.status === "ACTIVE" ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setDisableOpen(true)}
                className="min-h-11 inline-flex items-center gap-2"
              >
                <Ban aria-hidden="true" size={16} strokeWidth={1.5} />
                Disable link
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={handleStatusToggle}
                disabled={isToggling}
                className="min-h-11 inline-flex items-center gap-2"
              >
                <RotateCcw aria-hidden="true" size={16} strokeWidth={1.5} />
                {isToggling ? "Enabling..." : "Enable link"}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleDeleteTrigger}
              className="min-h-11 inline-flex items-center gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
            >
              <Trash2 aria-hidden="true" size={16} strokeWidth={1.5} />
              Delete link
            </Button>
          </div>
        </div>
      </section>

      <AlertDialog open={disableOpen} onOpenChange={setDisableOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disable link</AlertDialogTitle>
            <AlertDialogDescription>
              Visitors using /{link.code} will receive a 404 response until you
              re-enable it. Existing click history is preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={isToggling}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction disabled={isToggling} onClick={handleStatusToggle}>
              {isToggling ? "Disabling..." : "Disable"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete link</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete /{link.code}? Its short code
              remains permanently reserved and this cannot be undone.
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
