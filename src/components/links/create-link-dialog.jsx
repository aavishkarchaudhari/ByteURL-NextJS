"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { linkService } from "@/lib/links/linkService";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { createLinkSchema, getAliasRuleStatus } from "@/lib/validation/link";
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
import { Badge } from "@/components/ui/badge";
import { AliasRules } from "./alias-rules";
import { AdvancedOptions } from "./advanced-options";

export function CreateLinkDialog({
  open,
  onOpenChange,
  workspaceId,
  currentUsed = 0,
  initialDestination = "",
  onSuccess,
}) {
  const [serverError, setServerError] = useState(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [debouncedAlias, setDebouncedAlias] = useState("");
  const debounceTimerRef = useRef(null);
  const aliasInputRef = useRef(null);

  const planLimit =
    siteConfig.plans.list.find((plan) => plan.id === "free")?.activeLinks ?? 50;
  const isQuotaReached = currentUsed >= planLimit;
  const showCustomAliases = Boolean(siteConfig.features?.customAliases);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createLinkSchema),
    mode: "onBlur",
    defaultValues: {
      destination: initialDestination,
      alias: "",
      title: "",
    },
  });

  const aliasWatch = useWatch({ control, name: "alias", defaultValue: "" }) ?? "";

  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setServerError(null);
      setDebouncedAlias("");
    }
  }

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      reset({
        destination: initialDestination || "",
        alias: "",
        title: "",
      });
    }
  }, [open, initialDestination, reset]);

  // Debounce live preview update by 400ms
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedAlias(aliasWatch.trim());
    }, 400);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [aliasWatch]);

  // Determine if typed alias passes all format rules for the preview
  const aliasRules = getAliasRuleStatus(debouncedAlias);
  const isAliasValid =
    debouncedAlias.length > 0 && aliasRules.every((r) => r.met);
  const previewShortUrl = isAliasValid
    ? buildShortUrl(debouncedAlias)
    : null;

  const onSubmit = async (values) => {
    if (!workspaceId) return;
    if (isQuotaReached) {
      setServerError({
        message: `Your plan limit of ${planLimit} links is reached.`,
      });
      return;
    }

    setServerError(null);

    try {
      const created = await linkService.createLink(workspaceId, {
        destination: values.destination.trim(),
        alias: values.alias ? values.alias.trim() : undefined,
        title: values.title ? values.title.trim() : undefined,
      });

      const shortUrl = buildShortUrl(created.alias);

      toast.success("Link created", {
        action: {
          label: "Copy",
          onClick: () => {
            navigator.clipboard.writeText(shortUrl);
            toast.success("Short link copied");
          },
        },
      });

      setLiveAnnouncement("Link created successfully");
      onOpenChange?.(false);
      onSuccess?.();
    } catch (err) {
      if (Array.isArray(err?.fieldErrors) && err.fieldErrors.length > 0) {
        err.fieldErrors.forEach(({ field, message }) => {
          if (field === "destination" || field === "title" || field === "alias") {
            setError(field, { type: "server", message });
            if (field === "alias") {
              setFocus("alias");
            }
          }
        });
      } else if (
        err?.code === "LINK_QUOTA_REACHED" ||
        (err?.status === 409 && String(err?.title).toLowerCase().includes("quota"))
      ) {
        setServerError({
          message: `Your plan limit of ${planLimit} links is reached.`,
          correlationId: err?.correlationId,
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

  const handleOpenChange = (nextOpen) => {
    // Prevent closing while pending submit
    if (isSubmitting) return;
    onOpenChange?.(nextOpen);
  };

  const { ref: aliasFormRef, ...aliasRegisterProps } = register("alias");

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
            Turn any long URL into a short, manageable link.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {/* Server Error Alert */}
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/30 bg-danger-tint p-3 text-xs text-danger-text"
            >
              <p className="font-medium">{serverError.message}</p>
              {serverError.correlationId && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Reference: {serverError.correlationId}
                </p>
              )}
            </div>
          )}

          {/* Destination URL Field */}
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

          {/* Custom Alias Field */}
          {showCustomAliases && (
            <div className="space-y-1.5">
              <Label htmlFor="create-alias" className="text-xs font-medium">
                Custom alias (optional)
              </Label>
              <Input
                id="create-alias"
                type="text"
                autoComplete="off"
                placeholder="my-link"
                aria-invalid={Boolean(errors.alias)}
                aria-describedby={
                  errors.alias
                    ? "create-alias-error alias-rules-hint"
                    : "alias-rules-hint"
                }
                disabled={isSubmitting}
                {...aliasRegisterProps}
                ref={(el) => {
                  aliasFormRef(el);
                  aliasInputRef.current = el;
                }}
              />
              {errors.alias && (
                <p
                  id="create-alias-error"
                  role="alert"
                  className="text-xs font-medium text-danger-text"
                >
                  {errors.alias.message}
                </p>
              )}

              {/* Live Preview Line */}
              <div
                aria-live="polite"
                className="mt-1.5 flex items-center gap-1.5 rounded-md bg-secondary/40 px-2.5 py-1.5 text-xs text-muted-foreground font-mono"
              >
                <Link2 size={13} className="text-olive shrink-0" />
                <span className="truncate">
                  {previewShortUrl ? (
                    <span className="text-foreground font-medium">
                      {previewShortUrl}
                    </span>
                  ) : (
                    <span>
                      {siteConfig.domains.shortDomain}/
                      <span className="italic text-muted-foreground">
                        generated automatically
                      </span>
                    </span>
                  )}
                </span>
              </div>

              {/* Alias Rules checklist */}
              <AliasRules value={aliasWatch} id="alias-rules-hint" />
            </div>
          )}

          {/* Title Field */}
          <div className="space-y-1.5">
            <Label htmlFor="create-title" className="text-xs font-medium">
              Title (optional)
            </Label>
            <Input
              id="create-title"
              type="text"
              autoComplete="off"
              maxLength={120}
              placeholder="Marketing campaign link"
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

          {/* Advanced options */}
          <AdvancedOptions />

          {/* Quota reached banner */}
          {isQuotaReached && (
            <div className="rounded-lg border border-amber/30 bg-amber-tint p-3 text-xs flex items-center justify-between">
              <span className="text-[var(--amber-text)] font-medium">
                Your plan limit of {planLimit} links is reached.
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled
                className="gap-1 opacity-70"
              >
                <span>Upgrade</span>
                <Badge variant="secondary" className="text-[9px] px-1 py-0">
                  Soon
                </Badge>
              </Button>
            </div>
          )}

          {/* Dialog Footer */}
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

        {/* Live region for screen readers */}
        <div aria-live="polite" className="sr-only">
          {liveAnnouncement}
        </div>
      </DialogContent>
    </Dialog>
  );
}

