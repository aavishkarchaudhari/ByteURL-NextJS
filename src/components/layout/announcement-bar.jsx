"use client";

import { useState, useCallback } from "react";
import { X, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const { announcement } = siteConfig;

  const handleDismiss = useCallback(() => setDismissed(true), []);

  if (!announcement.enabled || dismissed) return null;

  return (
    <div
      role="banner"
      className="relative flex items-center justify-center gap-2 bg-[var(--dark-surface)] px-10 py-2.5 text-center text-sm font-medium text-[var(--dark-text)]"
    >
      <span>{announcement.text}</span>
      {announcement.link && (
        <a
          href={announcement.link.href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1 font-semibold text-[var(--amber)] underline-offset-2 hover:underline"
        >
          {announcement.link.label}
          <ArrowRight className="size-3.5" strokeWidth={1.5} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      <button
        onClick={handleDismiss}
        aria-label="Dismiss announcement"
        className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-md p-1 text-[var(--dark-text-2)] transition-colors hover:text-[var(--dark-text)]"
      >
        <X className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
