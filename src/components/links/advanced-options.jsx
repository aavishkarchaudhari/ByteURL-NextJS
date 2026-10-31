"use client";

import { useState } from "react";
import { ChevronDown, Sliders } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const OPTIONS = [
  {
    label: "Link expiry",
    description: "Set date and time when redirect expires",
  },
  {
    label: "Click limit",
    description: "Maximum clicks before redirect stops",
  },
  {
    label: "Password protection",
    description: "Require a passphrase to access",
  },
  {
    label: "One-time redirect",
    description: "Expiring after a single successful visit",
  },
  {
    label: "QR code generation",
    description: "Download vector and raster QR codes",
  },
];

export function AdvancedOptions({ id = "advanced-options-panel" }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-t border-border pt-4">
      <button
        type="button"
        id="advanced-options-trigger"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full min-h-11 items-center justify-between text-left text-sm font-medium text-foreground hover:text-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1"
      >
        <span className="inline-flex items-center gap-2">
          <Sliders size={16} strokeWidth={1.5} className="text-olive" />
          <span>Advanced link options</span>
        </span>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={cn(
            "transition-transform duration-200 text-muted-foreground",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div
          id={id}
          role="region"
          aria-labelledby="advanced-options-trigger"
          className="mt-3 space-y-2.5 pb-1"
        >
          {OPTIONS.map((opt) => (
            <div
              key={opt.label}
              className="flex items-center justify-between rounded-lg border border-border/70 bg-secondary/30 p-2.5 opacity-75"
            >
              <div>
                <p className="text-xs font-medium text-foreground">
                  {opt.label}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {opt.description}
                </p>
              </div>
              <Badge
                variant="secondary"
                className="text-[10px] font-semibold tracking-wider uppercase"
              >
                Soon
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

