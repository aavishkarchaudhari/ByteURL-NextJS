"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  CornerDownRight,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { linkService } from "@/lib/links/linkService";
import { buildShortUrl, getShortBaseUrl } from "@/lib/links/shortUrl";
import {
  createLinkSchema,
  toDateTimeLocalValue,
  toIsoUtcOrNull,
} from "@/lib/validation/link";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const EXPIRY_PRESETS = [
  { id: "never", label: "Never", hours: null },
  { id: "24h", label: "24h", hours: 24 },
  { id: "7d", label: "7d", hours: 24 * 7 },
  { id: "30d", label: "30d", hours: 24 * 30 },
];

function emptySubscribe() {
  return () => {};
}

function getClipboardReadSnapshot() {
  return (
    typeof navigator !== "undefined" &&
    Boolean(
      navigator.clipboard &&
        typeof navigator.clipboard.readText === "function"
    )
  );
}

function getClipboardServerSnapshot() {
  return false;
}

function parseHttpUrl(value) {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function computePresetExpiryValue(hours) {
  if (!hours) return "";
  const target = new Date(Date.now() + hours * 3_600_000);
  // Round up cleanly to the next minute so validation never sees a past instant.
  target.setSeconds(0, 0);
  target.setMinutes(target.getMinutes() + 1);
  return toDateTimeLocalValue(target.toISOString());
}

export function CreateLinkDialog({
  open,
  onOpenChange,
  currentUsed = 0,
  initialDestination = "",
  onSuccess,
}) {
  const [serverError, setServerError] = useState(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [createdLink, setCreatedLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activePreset, setActivePreset] = useState("never");
  const destinationRef = useRef(null);

  const planLimit = siteConfig.linkRules.maxPerUser ?? 100;
  const titleMax = siteConfig.linkRules.titleMaxLength ?? 120;
  const isQuotaReached = currentUsed >= planLimit;
  const usageRatio = Math.min(100, (currentUsed / Math.max(1, planLimit)) * 100);
  const isNearQuota = usageRatio >= 80;
  const shortBaseUrl = getShortBaseUrl();

  const canReadClipboard = useSyncExternalStore(
    emptySubscribe,
    getClipboardReadSnapshot,
    getClipboardServerSnapshot
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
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

  const watchedDestination = useWatch({ control, name: "destination" }) ?? "";
  const watchedTitle = useWatch({ control, name: "title" }) ?? "";
  const watchedExpiresAt = useWatch({ control, name: "expiresAt" }) ?? "";

  const parsedDestination = useMemo(
    () => parseHttpUrl(watchedDestination),
    [watchedDestination]
  );

  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setServerError(null);
      setCreatedLink(null);
      setCopied(false);
      setActivePreset("never");
      setLiveAnnouncement("");
    }
  }

  useEffect(() => {
    if (open) {
      reset({
        destination: initialDestination || "",
        title: "",
        expiresAt: "",
      });
      const timer = setTimeout(() => {
        destinationRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [open, initialDestination, reset]);

  const destinationRegister = register("destination");

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard?.readText();
      if (typeof text === "string" && text.trim()) {
        setValue("destination", text.trim(), {
          shouldValidate: true,
          shouldDirty: true,
        });
        destinationRef.current?.focus();
      }
    } catch {
      // Ignore denied clipboard reads silently.
    }
  };

  const handlePresetClick = (preset) => {
    setActivePreset(preset.id);
    setValue("expiresAt", computePresetExpiryValue(preset.hours), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleCopyCreated = async () => {
    if (!createdLink?.shortUrl) return;
    try {
      await navigator.clipboard?.writeText(createdLink.shortUrl);
      setCopied(true);
      toast.success("Short link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleCreateAnother = () => {
    setCreatedLink(null);
    setCopied(false);
    setServerError(null);
    setActivePreset("never");
    reset({ destination: "", title: "", expiresAt: "" });
    setTimeout(() => destinationRef.current?.focus(), 40);
  };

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
      let didAutoCopy = false;
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(shortUrl);
          didAutoCopy = true;
        }
      } catch {
        // Browser may require explicit click for clipboard write.
      }

      setCreatedLink({
        id: created?.id,
        code: created?.code,
        shortUrl,
        title: created?.title || "",
        destinationUrl: created?.destinationUrl || values.destination.trim(),
        expiresAt: created?.expiresAt || expiresAtIso,
      });
      setCopied(didAutoCopy);
      setLiveAnnouncement(`Short link created: ${shortUrl}`);
      toast.success(didAutoCopy ? "Link created & copied" : "Link created", {
        description: shortUrl,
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

      if (err?.code === "LINK_LIMIT_REACHED" || err?.status === 409) {
        setServerError({
          message: `You have reached the maximum of ${planLimit} links for your account.`,
          correlationId: null,
        });
      } else {
        setServerError({
          message: getErrorMessage(err),
          correlationId: getUserFacingReferenceId(err),
        });
      }
    }
  };

  const handleOpenChange = (nextOpen) => {
    if (isSubmitting) return;
    onOpenChange?.(nextOpen);
  };

  const handleFormKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  const formattedExpiry = createdLink?.expiresAt
    ? new Date(createdLink.expiresAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-[#171815]/32 supports-backdrop-filter:backdrop-blur-[6px] duration-200"
        className="w-full max-w-[calc(100%-2rem)] sm:max-w-[540px] gap-0 overflow-hidden rounded-[28px] border border-white/90 bg-[#fcfaf6]/95 p-0 text-[#171815] ring-0 backdrop-blur-2xl shadow-[0_32px_80px_-20px_rgba(23,24,21,0.32),0_12px_28px_-14px_rgba(23,24,21,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] duration-200"
      >
        {!isSubmitting && (
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            aria-label="Close dialog"
            className="absolute top-5 right-5 z-10 flex size-9 items-center justify-center rounded-full border border-[#171815]/10 bg-white/80 text-[#4a4d44] shadow-2xs transition-colors hover:bg-white hover:text-[#171815] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
          >
            <X aria-hidden="true" size={16} strokeWidth={1.75} />
          </button>
        )}

        {createdLink ? (
          <div className="flex flex-col">
            <div className="px-7 pt-8 pb-6">
              <div className="mb-5 flex size-12 items-center justify-center rounded-2xl border border-[#8cc600]/35 bg-[#e7eece] text-[#4a6900] animate-check-bounce">
                <Check
                  aria-hidden="true"
                  size={22}
                  strokeWidth={2.4}
                  className="animate-check-stroke"
                />
              </div>

              <DialogTitle className="font-display text-[32px] font-medium leading-[1.08] tracking-[-0.03em] text-[#171815]">
                Link{" "}
                <em className="italic font-normal text-[#5c8600]">ready.</em>
              </DialogTitle>
              <DialogDescription className="mt-2 text-sm leading-relaxed text-[#4a4d44]">
                {copied
                  ? "Copied to your clipboard and live for instant redirects."
                  : "Your short link is live and ready to share anywhere."}
              </DialogDescription>

              <div className="mt-6 rounded-2xl border border-[#171815]/10 bg-white/90 p-4 shadow-[0_10px_28px_-18px_rgba(23,24,21,0.18)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <a
                      href={createdLink.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-mono text-base font-semibold tracking-tight text-[#4a6900] hover:underline"
                    >
                      {createdLink.shortUrl}
                    </a>
                    <p
                      className="mt-1 truncate text-xs text-[#5c5f55]"
                      title={createdLink.destinationUrl}
                    >
                      {createdLink.destinationUrl}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyCreated}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#171815] px-4 text-xs font-medium text-[#f5efe6] shadow-[0_8px_20px_-8px_rgba(23,24,21,0.45)] transition-colors hover:bg-[#262920] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check
                          aria-hidden="true"
                          size={14}
                          strokeWidth={2.2}
                          className="text-[#a3e635]"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy aria-hidden="true" size={14} strokeWidth={1.75} />
                        <span>Copy link</span>
                      </>
                    )}
                  </button>
                </div>

                {(createdLink.title || formattedExpiry) && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#171815]/8 pt-3 text-xs text-[#4a4d44]">
                    {createdLink.title && (
                      <span className="truncate max-w-[260px] font-medium text-[#171815]">
                        {createdLink.title}
                      </span>
                    )}
                    {formattedExpiry && (
                      <span className="inline-flex items-center gap-1.5 text-[#5c5f55]">
                        <CalendarClock aria-hidden="true" size={13} strokeWidth={1.6} />
                        <span>Expires {formattedExpiry}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href={createdLink.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#171815]/12 bg-white/80 px-3.5 text-xs font-medium text-[#171815] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
                >
                  <ExternalLink aria-hidden="true" size={13} strokeWidth={1.75} />
                  <span>Open link</span>
                </a>
                {createdLink.id && (
                  <Link
                    href={`${siteConfig.routes.links}/${createdLink.id}`}
                    onClick={() => handleOpenChange(false)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#171815]/12 bg-white/80 px-3.5 text-xs font-medium text-[#171815] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600]"
                  >
                    <span>Edit &amp; analytics</span>
                    <ArrowRight aria-hidden="true" size={13} strokeWidth={1.75} />
                  </Link>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#171815]/8 bg-[#f2ece1]/75 px-7 py-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleCreateAnother}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#4a4d44] transition-colors hover:bg-white/70 hover:text-[#171815] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
              >
                <Plus aria-hidden="true" size={14} strokeWidth={2} />
                <span>Create another</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#171815] px-5 text-xs font-medium text-[#f5efe6] shadow-[0_8px_20px_-8px_rgba(23,24,21,0.45)] transition-colors hover:bg-[#262920] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} onKeyDown={handleFormKeyDown} noValidate>
            <div className="px-7 pt-7 pb-6">
              <div className="flex items-start gap-3.5 pr-10">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl border border-[#8cc600]/30 bg-[#e7eece] text-[#4a6900]">
                  <Link2 aria-hidden="true" size={18} strokeWidth={1.9} />
                </span>
                <div>
                  <DialogTitle className="font-display text-[30px] font-medium leading-[1.08] tracking-[-0.03em] text-[#171815]">
                    Create a{" "}
                    <em className="italic font-normal text-[#5c8600]">link.</em>
                  </DialogTitle>
                  <DialogDescription className="mt-1.5 text-sm leading-relaxed text-[#4a4d44]">
                    Paste a public URL. We assign a 6-character Base62 short code
                    automatically.
                  </DialogDescription>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {serverError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-[#d9423d]/25 bg-[#d9423d]/8 p-3.5 text-xs text-[#9c2823]"
                  >
                    <AlertCircle
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.75}
                      className="mt-0.5 shrink-0"
                    />
                    <div className="space-y-1">
                      <p className="font-medium leading-relaxed">
                        {serverError.message}
                      </p>
                      {serverError.correlationId && (
                        <p className="font-mono text-xs opacity-80">
                          Reference: {serverError.correlationId}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {isQuotaReached && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-[#d1762c]/30 bg-[#d1762c]/10 p-3.5 text-xs text-[#8a4614]">
                    <AlertCircle
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.75}
                      className="mt-0.5 shrink-0"
                    />
                    <p className="font-medium leading-relaxed">
                      You have reached your limit of {planLimit} links. Delete an
                      unused link to create a new one.
                    </p>
                  </div>
                )}

                {/* Destination URL */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="create-destination"
                      className="text-xs font-semibold text-[#171815]"
                    >
                      Destination URL
                    </label>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isNearQuota ? "text-[#9a4f18] font-medium" : "text-[#5c5f55]"
                      }`}
                    >
                      {currentUsed} / {planLimit} used
                    </span>
                  </div>

                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 flex items-center justify-center"
                    >
                      {parsedDestination && !errors.destination ? (
                        <CheckCircle2
                          size={17}
                          strokeWidth={1.9}
                          className="text-[#5c8600]"
                        />
                      ) : (
                        <Link2
                          size={17}
                          strokeWidth={1.75}
                          className="text-[#5c5f55]"
                        />
                      )}
                    </span>

                    <input
                      id="create-destination"
                      type="url"
                      inputMode="url"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="https://example.com/your-long-url"
                      aria-invalid={Boolean(errors.destination)}
                      aria-describedby={
                        errors.destination
                          ? "create-destination-error"
                          : "create-destination-preview"
                      }
                      disabled={isSubmitting}
                      className={`h-12 w-full rounded-2xl border bg-white/92 pl-10 pr-20 text-sm text-[#171815] placeholder:text-[#686b61] shadow-[0_6px_20px_-14px_rgba(23,24,21,0.18)] outline-none transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
                        errors.destination
                          ? "border-[#d9423d]/60 focus-visible:border-[#d9423d] focus-visible:ring-4 focus-visible:ring-[#d9423d]/15"
                          : "border-[#171815]/12 focus-visible:border-[#8cc600]/85 focus-visible:ring-4 focus-visible:ring-[#8cc600]/18"
                      }`}
                      {...destinationRegister}
                      ref={(el) => {
                        destinationRegister.ref(el);
                        destinationRef.current = el;
                      }}
                    />

                    {watchedDestination ? (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          setValue("destination", "", {
                            shouldValidate: false,
                            shouldDirty: true,
                          });
                          destinationRef.current?.focus();
                        }}
                        aria-label="Clear URL"
                        className="absolute right-2 flex size-8 items-center justify-center rounded-full text-[#5c5f55] transition-colors hover:bg-[#171815]/6 hover:text-[#171815] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
                      >
                        <X aria-hidden="true" size={15} strokeWidth={1.75} />
                      </button>
                    ) : (
                      canReadClipboard && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={handlePaste}
                          className="absolute right-2 inline-flex h-8 items-center gap-1 rounded-full border border-[#171815]/10 bg-[#f5efe6]/90 px-2.5 text-xs font-medium text-[#3b3d35] transition-colors hover:bg-[#e7eece] hover:text-[#171815] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
                        >
                          <Clipboard aria-hidden="true" size={12} strokeWidth={1.8} />
                          <span>Paste</span>
                        </button>
                      )
                    )}
                  </div>

                  {errors.destination ? (
                    <p
                      id="create-destination-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#b3302b]"
                    >
                      <AlertCircle aria-hidden="true" size={13} strokeWidth={1.9} />
                      <span>{errors.destination.message}</span>
                    </p>
                  ) : (
                    <div
                      id="create-destination-preview"
                      className="flex items-center justify-between gap-2 px-1 pt-0.5 text-xs text-[#5c5f55]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono">
                        <CornerDownRight
                          aria-hidden="true"
                          size={13}
                          strokeWidth={1.75}
                          className="shrink-0 text-[#5c8600]"
                        />
                        <span className="truncate">
                          {shortBaseUrl}/
                          <span className="font-semibold text-[#4a6900]">
                            ••••••
                          </span>
                        </span>
                      </span>
                      {parsedDestination && (
                        <span className="shrink-0 truncate max-w-[180px] text-[#4a4d44]">
                          → {parsedDestination.hostname}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="create-title"
                      className="text-xs font-semibold text-[#171815]"
                    >
                      Title{" "}
                      <span className="font-normal text-[#5c5f55]">
                        (optional)
                      </span>
                    </label>
                    <span className="font-mono text-xs tabular-nums text-[#5c5f55]">
                      {watchedTitle.length}/{titleMax}
                    </span>
                  </div>
                  <input
                    id="create-title"
                    type="text"
                    autoComplete="off"
                    maxLength={titleMax}
                    placeholder="Product launch announcement"
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={
                      errors.title ? "create-title-error" : undefined
                    }
                    disabled={isSubmitting}
                    className={`h-11 w-full rounded-xl border bg-white/85 px-3.5 text-sm text-[#171815] placeholder:text-[#686b61] shadow-2xs outline-none transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
                      errors.title
                        ? "border-[#d9423d]/60 focus-visible:border-[#d9423d] focus-visible:ring-4 focus-visible:ring-[#d9423d]/15"
                        : "border-[#171815]/10 focus-visible:border-[#8cc600]/85 focus-visible:ring-4 focus-visible:ring-[#8cc600]/16"
                    }`}
                    {...register("title")}
                  />
                  {errors.title && (
                    <p
                      id="create-title-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#b3302b]"
                    >
                      <AlertCircle aria-hidden="true" size={13} strokeWidth={1.9} />
                      <span>{errors.title.message}</span>
                    </p>
                  )}
                </div>

                {/* Expiration with quick presets */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="create-expires"
                      className="text-xs font-semibold text-[#171815]"
                    >
                      Expiration{" "}
                      <span className="font-normal text-[#5c5f55]">
                        (optional)
                      </span>
                    </label>
                    <div
                      role="group"
                      aria-label="Expiration presets"
                      className="flex items-center gap-1 rounded-full border border-[#171815]/10 bg-white/70 p-0.5"
                    >
                      {EXPIRY_PRESETS.map((preset) => {
                        const isSelected =
                          preset.id === "never"
                            ? !watchedExpiresAt
                            : activePreset === preset.id && Boolean(watchedExpiresAt);
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={isSubmitting}
                            aria-pressed={isSelected}
                            onClick={() => handlePresetClick(preset)}
                            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer ${
                              isSelected
                                ? "bg-[#171815] text-[#f5efe6]"
                                : "text-[#4a4d44] hover:text-[#171815]"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    id="create-expires"
                    type="datetime-local"
                    aria-invalid={Boolean(errors.expiresAt)}
                    aria-describedby={
                      errors.expiresAt
                        ? "create-expires-error"
                        : "create-expires-hint"
                    }
                    disabled={isSubmitting}
                    className={`h-11 w-full rounded-xl border bg-white/85 px-3.5 text-sm text-[#171815] shadow-2xs outline-none transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
                      errors.expiresAt
                        ? "border-[#d9423d]/60 focus-visible:border-[#d9423d] focus-visible:ring-4 focus-visible:ring-[#d9423d]/15"
                        : "border-[#171815]/10 focus-visible:border-[#8cc600]/85 focus-visible:ring-4 focus-visible:ring-[#8cc600]/16"
                    }`}
                    {...register("expiresAt", {
                      onChange: (event) => {
                        setActivePreset(event.target.value ? "custom" : "never");
                      },
                    })}
                  />

                  {errors.expiresAt ? (
                    <p
                      id="create-expires-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#b3302b]"
                    >
                      <AlertCircle aria-hidden="true" size={13} strokeWidth={1.9} />
                      <span>{errors.expiresAt.message}</span>
                    </p>
                  ) : (
                    <p id="create-expires-hint" className="text-xs text-[#5c5f55]">
                      {watchedExpiresAt
                        ? "Stored in UTC. Expired links return HTTP 410."
                        : "Stays active until you disable or delete it."}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-[#171815]/8 bg-[#f2ece1]/75 px-7 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="hidden text-xs text-[#5c5f55] sm:inline-flex sm:items-center sm:gap-1.5">
                <kbd className="rounded-md border border-[#171815]/12 bg-white/80 px-1.5 py-0.5 font-mono text-xs text-[#3b3d35]">
                  Ctrl
                </kbd>
                <span>+</span>
                <kbd className="rounded-md border border-[#171815]/12 bg-white/80 px-1.5 py-0.5 font-mono text-xs text-[#3b3d35]">
                  Enter
                </kbd>
                <span>to create</span>
              </span>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleOpenChange(false)}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-[#171815]/12 bg-white/80 px-5 text-sm font-medium text-[#3b3d35] transition-colors hover:bg-white hover:text-[#171815] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isQuotaReached}
                  className="group inline-flex h-11 min-w-[144px] items-center justify-center gap-2 rounded-full bg-[#171815] px-6 text-sm font-medium text-[#f5efe6] shadow-[0_10px_24px_-10px_rgba(23,24,21,0.5)] transition-all hover:bg-[#262920] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        size={15}
                        strokeWidth={2}
                        className="animate-spin text-[#a3e635]"
                      />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <span>Create link</span>
                      <ArrowRight
                        aria-hidden="true"
                        size={15}
                        strokeWidth={2}
                        className="text-[#a3e635] transition-transform duration-150 group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}

        <div aria-live="polite" className="sr-only">
          {liveAnnouncement}
        </div>
      </DialogContent>
    </Dialog>
  );
}
