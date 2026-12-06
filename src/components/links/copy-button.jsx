"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { buildShortUrl } from "@/lib/links/shortUrl";

export function CopyButton({ link, alias, shortUrl }) {
  const [copied, setCopied] = useState(false);
  const resolvedUrl = shortUrl || buildShortUrl(link || alias);
  const labelTarget = link?.alias || link?.code || alias || resolvedUrl;

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(resolvedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard write failures
    }
  }

  return (
    <button
      type="button"
      title={copied ? "Copied!" : "Copy short link"}
      aria-label={copied ? `Copied ${labelTarget}` : `Copy ${labelTarget}`}
      className={`flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        copied
          ? "bg-success-tint text-success-text"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      }`}
      onClick={handleCopy}
    >
      {copied ? (
        <Check
          aria-hidden="true"
          size={16}
          strokeWidth={2}
          className="text-success-text animate-in zoom-in-75 duration-150"
        />
      ) : (
        <Copy aria-hidden="true" size={16} strokeWidth={1.5} />
      )}
    </button>
  );
}
