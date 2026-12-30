"use client";

import * as React from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export function SubmitButton({
  children,
  pending = false,
  disabled = false,
  className,
  ...props
}) {
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      aria-disabled={disabled || pending}
      className={cn(
        "group relative inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#171815] px-6 text-sm font-medium text-[#f5efe6] shadow-[0_10px_24px_-10px_rgba(23,24,21,0.5)] transition-all hover:bg-[#262920] active:scale-[0.99] disabled:opacity-55 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] focus-visible:ring-offset-2 cursor-pointer",
        className
      )}
      {...props}
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          <Loader2
            aria-hidden="true"
            size={16}
            strokeWidth={1.75}
            className="animate-spin text-[#a3e635]"
          />
          <span>Please wait...</span>
        </span>
      ) : (
        <>
          <span>{children}</span>
          <ArrowRight
            aria-hidden="true"
            size={16}
            strokeWidth={2}
            className="text-[#a3e635] transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </>
      )}
    </button>
  );
}

