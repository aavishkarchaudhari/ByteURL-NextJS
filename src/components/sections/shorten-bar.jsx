"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Clipboard, Loader2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { validateUrl } from "@/lib/shorten/validateUrl";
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
  className,
}) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const inputRef = useRef(null);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const hasClipboard = useSyncExternalStore(
    emptySubscribe,
    getClipboardSnapshot,
    getClipboardServerSnapshot
  );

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

  function handleUseExample() {
    setUrl(EXAMPLE_URL);
    if (error) setError("");
    inputRef.current?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateUrl(url);

    if (!result.ok) {
      setError(result.message);
      inputRef.current?.focus();
      return;
    }

    setError("");
    setIsPending(true);

    const params = new URLSearchParams();
    params.set("url", result.url);
    if (isAuthenticated) {
      params.set("create", "1");
      router.push(`${siteConfig.routes.links}?${params.toString()}`);
      return;
    }
    router.push(`${siteConfig.routes.signup}?${params.toString()}`);
  }

  return (
    <div className={cn("mx-auto w-full max-w-[560px]", className)}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(
          "relative w-full rounded-2xl sm:rounded-full border p-1.5 transition-all duration-200",
          "bg-[var(--glass-fill)] backdrop-blur-md shadow-[var(--shadow-card)]",
          "flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0",
          "focus-within:border-[var(--olive)] focus-within:ring-2 focus-within:ring-[var(--olive)]/25",
          error ? "border-[var(--danger)]" : "border-[var(--glass-border)]"
        )}
      >
        <label htmlFor={inputId} className="sr-only">
          Paste a long URL to shorten
        </label>
        <div className="relative flex flex-1 items-center min-w-0">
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
            className="w-full bg-transparent px-4 sm:px-5 py-3 text-base text-foreground placeholder:text-[var(--text-secondary)] font-sans outline-none min-h-11"
          />
          {hasClipboard && (
            <button
              type="button"
              onClick={handlePaste}
              aria-label="Paste link from clipboard"
              title="Paste link from clipboard"
              className="shrink-0 text-[var(--text-secondary)] hover:text-foreground p-2 mr-1 rounded-full transition-colors min-h-11 min-w-11 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-ring outline-none"
            >
              <Clipboard aria-hidden="true" size={16} strokeWidth={1.5} />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          aria-disabled={isPending}
          className="w-full sm:w-[136px] min-h-11 shrink-0 rounded-xl sm:rounded-full bg-primary text-primary-foreground font-medium text-sm px-5 py-2.5 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center shadow-[var(--shadow-btn)] focus-visible:ring-2 focus-visible:ring-ring outline-none"
        >
          {isPending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2
                aria-hidden="true"
                size={16}
                strokeWidth={1.5}
                className="animate-spin"
              />
              <span>Shortening...</span>
            </span>
          ) : (
            <span>Shorten link</span>
          )}
        </button>
      </form>

      <div
        aria-live="polite"
        className="mt-2 min-h-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-3 text-xs"
      >
        <div className="flex-1">
          {error && (
            <p id={errorId} className="text-[var(--danger-text)] font-medium">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleUseExample}
            aria-label={`Fill with example link ${EXAMPLE_URL}`}
            className="text-xs text-[var(--text-secondary)] hover:text-foreground underline underline-offset-4 transition-colors min-h-11 inline-flex items-center"
          >
            Try example
          </button>
          {enableShortcut && (
            <span
              aria-hidden="true"
              className="hidden md:inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] border border-border/60 bg-secondary/40 rounded px-1.5 py-0.5"
            >
              Press <kbd className="font-mono font-medium">/</kbd>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
