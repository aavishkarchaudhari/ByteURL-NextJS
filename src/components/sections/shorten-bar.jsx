"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { validateUrl } from "@/lib/shorten/validateUrl";
import { linkService } from "@/lib/links/linkService";
import { buildShortUrl, getShortBaseUrl } from "@/lib/links/shortUrl";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { cn } from "@/lib/cn";

const EXAMPLE_URL = "https://example.test/long-sample-destination-url-for-testing";

function emptySubscribe() {
  return () => {};
}

function getClipboardSnapshot() {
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

export function ShortenBar({
  idPrefix = "shorten-bar",
  enableShortcut = false,
  variant = "default",
  className,
}) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const isOnDark = variant === "on-dark";
  const isHero = variant === "hero";
  const shortBaseUrl = getShortBaseUrl();

  const hasClipboard = useSyncExternalStore(
    emptySubscribe,
    getClipboardSnapshot,
    getClipboardServerSnapshot
  );

  const liveValidation = useMemo(() => {
    const trimmed = url.trim();
    if (!trimmed) return null;
    return validateUrl(trimmed);
  }, [url]);

  const inputId = `${idPrefix}-input`;
  const errorId = `${idPrefix}-error`;

  useEffect(() => {
    if (!enableShortcut) return;

    function handleKeyDown(event) {
      if (event.key !== "/") return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      if (!target) return;
      const tagName = target.tagName ? target.tagName.toUpperCase() : "";
      const isEditable =
        target.isContentEditable ||
        tagName === "INPUT" ||
        tagName === "TEXTAREA" ||
        tagName === "SELECT";

      if (isEditable) return;

      event.preventDefault();
      inputRef.current?.focus();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enableShortcut]);

  async function handlePaste() {
    try {
      if (!navigator?.clipboard?.readText) return;
      const text = await navigator.clipboard.readText();
      if (typeof text === "string" && text.length > 0) {
        setUrl(text);
        if (error) setError("");
        inputRef.current?.focus();
      }
    } catch {
      // Ignore denied or failed clipboard reads silently
    }
  }

  function handleClear() {
    setUrl("");
    setError("");
    inputRef.current?.focus();
  }

  function handleUseExample() {
    setUrl(EXAMPLE_URL);
    if (error) setError("");
    inputRef.current?.focus();
  }

  async function handleCopyCreated() {
    if (!createdLink?.shortUrl) return;
    try {
      await navigator.clipboard?.writeText(createdLink.shortUrl);
      setCopied(true);
      toast.success("Short link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = validateUrl(url);

    if (!result.ok) {
      setError(result.message);
      inputRef.current?.focus();
      return;
    }

    setError("");
    setCreatedLink(null);
    setCopied(false);
    setIsPending(true);

    if (!isAuthenticated) {
      const params = new URLSearchParams();
      params.set("url", result.url);
      router.push(`${siteConfig.routes.signup}?${params.toString()}`);
      return;
    }

    try {
      const created = await linkService.createLink({
        destinationUrl: result.url,
      });
      const shortUrl = created?.shortUrl || buildShortUrl(created);
      let didAutoCopy = false;
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(shortUrl);
          didAutoCopy = true;
        }
      } catch {
        // Clipboard write may require explicit user gesture on some browsers.
      }

      setCreatedLink({
        id: created?.id,
        shortUrl,
        destinationUrl: created?.destinationUrl || result.url,
      });
      setCopied(didAutoCopy);
      setUrl("");
      toast.success(didAutoCopy ? "Short link created & copied" : "Short link created", {
        description: shortUrl,
      });
    } catch (err) {
      if (err?.status === 401) {
        const params = new URLSearchParams();
        params.set("create", "1");
        params.set("url", result.url);
        router.push(
          `${siteConfig.routes.login}?next=${encodeURIComponent(`${siteConfig.routes.links}?${params.toString()}`)}`
        );
        return;
      }
      setError(getErrorMessage(err));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className={cn("mx-auto w-full max-w-[600px]", className)}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(
          "relative w-full rounded-2xl sm:rounded-full border p-1.5 sm:p-2 transition-all duration-200",
          isOnDark
            ? "bg-[#f5efe6] shadow-[0_24px_60px_-20px_rgba(24,24,22,0.45)]"
            : isHero
              ? "bg-white/95 shadow-[0_18px_48px_-14px_rgba(23,24,21,0.18)] backdrop-blur-md"
              : "bg-[var(--surface-elevated)] backdrop-blur-md shadow-[var(--shadow-card)]",
          "flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-1",
          "focus-within:ring-2",
          isOnDark
            ? "focus-within:border-[var(--olive)] focus-within:ring-[#f5efe6]/40"
            : isHero
              ? "focus-within:border-[#8cc600]/70 focus-within:ring-[#8cc600]/25"
              : "focus-within:border-[var(--olive)] focus-within:ring-[var(--olive)]/20",
          error
            ? "border-[var(--danger)]"
            : isOnDark
              ? "border-[#f5efe6]/60"
              : isHero
                ? "border-black/8"
                : "border-white/70"
        )}
      >
        <label htmlFor={inputId} className="sr-only">
          Paste a long URL to shorten
        </label>
        <div className="relative flex flex-1 items-center min-w-0 pl-3 sm:pl-4">
          <span
            aria-hidden="true"
            className="shrink-0 mr-2 flex items-center justify-center"
          >
            {liveValidation?.ok ? (
              <CheckCircle2
                size={18}
                strokeWidth={1.75}
                className={cn(
                  "transition-colors",
                  isHero ? "text-[#6b9c00]" : "text-[var(--success-text)]"
                )}
              />
            ) : (
              <Link2
                size={18}
                strokeWidth={1.65}
                className={cn(
                  "transition-colors",
                  isHero ? "text-[#171815]" : "text-[var(--olive)]"
                )}
              />
            )}
          </span>
          <input
            ref={inputRef}
            id={inputId}
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="Paste a long URL here"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError("");
            }}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? errorId : undefined}
            className="w-full bg-transparent pr-2 py-3 text-base text-foreground placeholder:text-[var(--text-secondary)] font-sans outline-none min-h-11"
          />
          {url ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear URL"
              className="shrink-0 text-[var(--text-secondary)] hover:text-foreground rounded-full transition-colors min-h-10 min-w-10 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-ring outline-none"
            >
              <X aria-hidden="true" size={16} strokeWidth={1.75} />
            </button>
          ) : (
            hasClipboard && (
              <button
                type="button"
                onClick={handlePaste}
                aria-label="Paste link from clipboard"
                title="Paste link from clipboard"
                className="shrink-0 text-[var(--text-secondary)] hover:text-foreground hover:bg-secondary/60 rounded-full transition-colors min-h-10 min-w-10 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-ring outline-none"
              >
                <Clipboard aria-hidden="true" size={16} strokeWidth={1.5} />
              </button>
            )
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          aria-disabled={isPending}
          className={cn(
            "group w-full sm:w-[158px] min-h-12 shrink-0 rounded-xl sm:rounded-full font-medium text-sm px-5 py-2.5 transition-all hover:opacity-92 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-ring outline-none cursor-pointer",
            isHero
              ? "bg-[#171815] text-[#f5efe6] shadow-[0_8px_22px_-8px_rgba(23,24,21,0.45)]"
              : "bg-primary text-primary-foreground shadow-[var(--shadow-btn)]"
          )}
        >
          {isPending ? (
            <>
              <Loader2
                aria-hidden="true"
                size={15}
                strokeWidth={1.75}
                className="animate-spin"
              />
              <span>Shortening...</span>
            </>
          ) : (
            <>
              <span>Shorten link</span>
              <ArrowRight
                aria-hidden="true"
                size={15}
                strokeWidth={2}
                className={cn(
                  "transition-transform duration-200 group-hover:translate-x-0.5",
                  isHero && "text-[var(--lime-bright)]"
                )}
              />
            </>
          )}
        </button>
      </form>

      <div
        aria-live="polite"
        className={cn(
          "mt-3 min-h-7 flex flex-col sm:flex-row sm:items-center gap-2 px-3 text-xs",
          isHero && !error && !liveValidation?.ok
            ? "sm:justify-center"
            : "sm:justify-between"
        )}
      >
        {(error || liveValidation?.ok) && (
          <div className="flex-1 text-left">
            {error ? (
              <p
                id={errorId}
                className={cn(
                  "font-medium",
                  isOnDark ? "text-[#ffd2cf]" : "text-[var(--danger-text)]"
                )}
              >
                {error}
              </p>
            ) : (
              <p
                className={cn(
                  "inline-flex items-center gap-1.5 font-mono text-xs",
                  isOnDark
                    ? "text-[#e6ded5]"
                    : isHero
                      ? "text-[#4a6900] font-medium"
                      : "text-[var(--olive)]"
                )}
              >
                <span>Ready:</span>
                <span className="opacity-85">{shortBaseUrl}/a7k9x2</span>
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 self-center sm:self-auto">
          <button
            type="button"
            onClick={handleUseExample}
            aria-label={`Fill with example link ${EXAMPLE_URL}`}
            className={cn(
              "text-xs font-medium transition-colors min-h-8 inline-flex items-center cursor-pointer",
              isOnDark
                ? "text-[#e6ded5] hover:text-[#f5efe6] underline underline-offset-4"
                : isHero
                  ? "text-[#2c2e26] hover:text-[#171815]"
                  : "text-[var(--text-secondary)] hover:text-foreground underline underline-offset-4"
            )}
          >
            Try example
          </button>
          {enableShortcut && (
            <>
              <span aria-hidden="true" className="hidden md:inline text-[#171815]/30">
                ·
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "hidden md:inline-flex items-center gap-1 text-xs rounded-md px-2 py-0.5 border",
                  isOnDark
                    ? "text-[#e6ded5] border-white/25 bg-white/10"
                    : isHero
                      ? "text-[#2c2e26] border-[#171815]/12 bg-[#f5efe6]/75 backdrop-blur-sm"
                      : "text-[var(--text-secondary)] border-border/70 bg-[var(--surface-elevated)]"
                )}
              >
                Press <kbd className="font-mono font-semibold">/</kbd>
              </span>
            </>
          )}
        </div>
      </div>

      {createdLink && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-3 flex flex-col gap-3 rounded-2xl border p-3.5 text-left backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between",
            isOnDark
              ? "border-white/20 bg-[#f5efe6]/95 text-[#171815] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)]"
              : "border-white/85 bg-[#fcfaf6]/92 text-[#171815] shadow-[0_18px_45px_-20px_rgba(23,24,21,0.2)]"
          )}
        >
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-2 shrink-0 rounded-full bg-[#8cc600]" />
              <a
                href={createdLink.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-mono text-sm font-semibold text-[#4a6900] hover:underline"
              >
                {createdLink.shortUrl}
              </a>
            </div>
            <p className="truncate text-xs text-[#4a4d44]">
              {createdLink.destinationUrl}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCreated}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#171815] px-3.5 text-xs font-medium text-[#f5efe6] hover:bg-[#262920] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check aria-hidden="true" size={14} strokeWidth={2} className="text-[#a3e635]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" size={14} strokeWidth={1.75} />
                  <span>Copy</span>
                </>
              )}
            </button>
            <a
              href={createdLink.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open short link in a new tab"
              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#171815]/12 bg-white/80 px-3 text-xs font-medium text-[#171815] hover:bg-white transition-colors"
            >
              <ExternalLink aria-hidden="true" size={13} strokeWidth={1.75} />
              <span>Open</span>
            </a>
            {createdLink.id && (
              <Link
                href={`${siteConfig.routes.links}/${createdLink.id}`}
                className="inline-flex min-h-9 items-center rounded-full border border-[#171815]/12 bg-white/80 px-3 text-xs font-medium text-[#171815] hover:bg-white transition-colors"
              >
                Details
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
