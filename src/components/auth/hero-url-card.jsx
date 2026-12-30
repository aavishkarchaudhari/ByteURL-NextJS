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
      className="rounded-2xl border border-[#8cc600]/35 bg-[#e7eece]/60 backdrop-blur-sm p-3.5 shadow-2xs"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-white/80 p-2 text-[#4a6900] shrink-0">
          <Link2 aria-hidden="true" size={16} strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#171815]">
              Ready to shorten after signup
            </p>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-xs font-semibold text-[#4a6900]">
              <Sparkles size={11} strokeWidth={2} />
              Queued
            </span>
          </div>
          <p
            className="text-xs text-[#3b3d35] font-mono truncate mt-0.5"
            title={validUrl}
          >
            {validUrl}
          </p>
        </div>
      </div>
    </div>
  );
}
