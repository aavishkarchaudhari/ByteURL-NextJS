"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Minus } from "lucide-react";
import { cn } from "@/lib/cn";

function Checkbox({ className, indeterminate, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      indeterminate={indeterminate}
      className={cn(
        "peer relative flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border)] bg-card text-primary-foreground transition-all duration-200 outline-none",
        "hover:scale-[1.05] hover:border-[var(--olive)] active:scale-[0.95]",
        "focus-visible:border-[var(--olive)] focus-visible:ring-3 focus-visible:ring-[var(--olive)]/30",
        "data-checked:border-[var(--olive)] data-checked:bg-[var(--olive)] data-checked:text-[#F5EFE6] data-checked:animate-check-bounce",
        "data-indeterminate:border-[var(--olive)] data-indeterminate:bg-[var(--olive)] data-indeterminate:text-[#F5EFE6]",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100",
        "after:absolute after:-inset-2.5",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current"
        render={(indicatorProps, state) => (
          <span {...indicatorProps} className="flex items-center justify-center">
            {state.indeterminate ? (
              <Minus aria-hidden="true" size={14} strokeWidth={2} />
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-3.5"
              >
                <path
                  d="M4 12L10 18L20 6"
                  stroke="currentColor"
                  strokeWidth={2.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-check-stroke"
                />
              </svg>
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
