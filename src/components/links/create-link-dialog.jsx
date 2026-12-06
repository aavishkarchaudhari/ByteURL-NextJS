"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { linkService } from "@/lib/links/linkService";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { createLinkSchema, toIsoUtcOrNull } from "@/lib/validation/link";
import { getErrorMessage } from "@/lib/api/errorMessages";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function CreateLinkDialog({
  open,
  onOpenChange,
  currentUsed = 0,
  initialDestination = "",
  onSuccess,
}) {
  const [serverError, setServerError] = useState(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const planLimit = siteConfig.linkRules.maxPerUser ?? 500;
  const isQuotaReached = currentUsed >= planLimit;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createLinkSchema),
    mode: "onBlur",
    defaultValues: {
      destination: initialDestination,
      title: "",
      expiresAt: "",
    },
  });

  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setServerError(null);
    }
  }

  useEffect(() => {
    if (open) {
      reset({
        destination: initialDestination || "",
        title: "",
        expiresAt: "",
      });
    }
  }, [open, initialDestination, reset]);

  const onSubmit = async (values) => {
    if (isQuotaReached) {
      setServerError({
        message: `You have reached the maximum of ${planLimit} links for your account.`,
      });
      return;
    }

    setServerError(null);

    try {
      const expiresAtIso = toIsoUtcOrNull(values.expiresAt);
      const created = await linkService.createLink({
        destinationUrl: values.destination.trim(),
        title: values.title ? values.title.trim() : undefined,
        ...(expiresAtIso ? { expiresAt: expiresAtIso } : {}),
      });

      const shortUrl = created?.shortUrl || buildShortUrl(created);

      toast.success("Link created", {
        description: shortUrl,
        action: {
          label: "Copy",
          onClick: () => {
            navigator.clipboard?.writeText(shortUrl);
            toast.success("Short link copied");
          },
        },
      });

      setLiveAnnouncement("Link created successfully");
      onOpenChange?.(false);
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

      if (err?.code === "LINK_LIMIT_REACHED" || err?.status === 409) {
        setServerError({
          message: `You have reached the maximum of ${planLimit} links for your account.`,
          correlationId: err?.correlationId,
        });
      } else {
        setServerError({
          message: getErrorMessage(err),
          correlationId: err?.correlationId,
        });
      }
    }
  };

  const handleOpenChange = (nextOpen) => {
    if (isSubmitting) return;
    onOpenChange?.(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!isSubmitting}
        onEscapeKeyDown={(e) => isSubmitting && e.preventDefault()}
        onPointerDownOutside={(e) => isSubmitting && e.preventDefault()}
        className="sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-light text-foreground tracking-tight">
            Create short link
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Paste any public HTTP or HTTPS URL. ByteURL assigns a unique short
            code automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/30 bg-danger-tint p-3 text-xs text-danger-text"
            >
              <p className="font-medium">{serverError.message}</p>
              {serverError.correlationId && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Reference: {serverError.correlationId}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="create-destination" className="text-xs font-medium">
              Destination URL <span className="text-danger-text">*</span>
            </Label>
            <Input
              id="create-destination"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://example.com/my-long-url"
              aria-invalid={Boolean(errors.destination)}
              aria-describedby={
                errors.destination ? "create-destination-error" : undefined
              }
              disabled={isSubmitting}
              {...register("destination")}
            />
            {errors.destination && (
              <p
                id="create-destination-error"
                role="alert"
                className="text-xs font-medium text-danger-text"
              >
                {errors.destination.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-title" className="text-xs font-medium">
              Title (optional)
            </Label>
            <Input
              id="create-title"
              type="text"
              autoComplete="off"
              maxLength={120}
              placeholder="Product launch announcement"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={
                errors.title ? "create-title-error" : undefined
              }
              disabled={isSubmitting}
              {...register("title")}
            />
            {errors.title && (
              <p
                id="create-title-error"
                role="alert"
                className="text-xs font-medium text-danger-text"
              >
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-expires" className="text-xs font-medium">
              Expiration date &amp; time (optional)
            </Label>
            <Input
              id="create-expires"
              type="datetime-local"
              aria-invalid={Boolean(errors.expiresAt)}
              aria-describedby={
                errors.expiresAt ? "create-expires-error" : "create-expires-hint"
              }
              disabled={isSubmitting}
              {...register("expiresAt")}
            />
            {errors.expiresAt ? (
              <p
                id="create-expires-error"
                role="alert"
                className="text-xs font-medium text-danger-text"
              >
                {errors.expiresAt.message}
              </p>
            ) : (
              <p id="create-expires-hint" className="text-xs text-muted-foreground">
                Leave blank if this link should stay active indefinitely.
              </p>
            )}
          </div>

          {isQuotaReached && (
            <div className="rounded-lg border border-amber/30 bg-amber-tint p-3 text-xs text-[var(--amber-text)] font-medium">
              You have reached your account limit of {planLimit} links. Delete an
              unused link to create a new one.
            </div>
          )}

          <DialogFooter className="pt-2 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isQuotaReached}
              className="min-w-[120px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                "Create link"
              )}
            </Button>
          </DialogFooter>
        </form>

        <div aria-live="polite" className="sr-only">
          {liveAnnouncement}
        </div>
      </DialogContent>
    </Dialog>
  );
}
