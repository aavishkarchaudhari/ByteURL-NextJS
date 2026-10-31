"use client";

import { Link2, Sparkles } from "lucide-react";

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
      className="mb-6 rounded-xl border border-[var(--olive)]/30 bg-card p-4 shadow-2xs animate-in fade-in-0 duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-olive/10 p-2 text-olive shrink-0 mt-0.5">
          <Link2 aria-hidden="true" size={16} strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold text-foreground">
              Your link will be ready after signup
            </p>
            <span className="inline-flex items-center gap-1 rounded bg-[var(--amber-tint)] px-1.5 py-0.2 text-[10px] font-semibold text-[var(--amber-text)]">
              <Sparkles size={10} strokeWidth={2} />
              Pending
            </span>
          </div>
          <p
            className="text-xs text-[var(--text-secondary)] font-mono truncate mt-1"
            title={validUrl}
          >
            {validUrl}
          </p>
        </div>
      </div>
    </div>
  );
}
