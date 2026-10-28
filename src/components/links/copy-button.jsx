"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { buildShortUrl } from "@/lib/links/shortUrl";

export function CopyButton({ alias }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(buildShortUrl(alias));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard write failures
    }
  }

  return (
    <button
      type="button"
      aria-label={`Copy ${alias}`}
      className="hover:bg-secondary flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={handleCopy}
    >
      {copied ? (
        <Check aria-hidden="true" size={17} strokeWidth={1.5} className="text-success-text" />
      ) : (
        <Copy aria-hidden="true" size={17} strokeWidth={1.5} />
      )}
    </button>
  );
}
