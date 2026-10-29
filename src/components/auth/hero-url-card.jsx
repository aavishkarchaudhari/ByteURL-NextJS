"use client";

import { Link2 } from "lucide-react";

export function getValidatedHeroUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function HeroUrlCard({ url }) {
  const validUrl = getValidatedHeroUrl(url);
  if (!validUrl) return null;

  return (
    <div
      role="region"
      aria-label="Pending link destination"
      className="mb-6 rounded-xl border border-border bg-card/90 p-4 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-olive/10 p-2 text-olive shrink-0 mt-0.5">
          <Link2 aria-hidden="true" size={16} strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-foreground">
            Your link will be ready after signup
          </p>
          <p
            className="text-xs text-[var(--text-secondary)] font-mono truncate mt-0.5"
            title={validUrl}
          >
            {validUrl}
          </p>
        </div>
      </div>
    </div>
  );
}

