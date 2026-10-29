"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function SubmitButton({
  children,
  pending = false,
  disabled = false,
  className,
  ...props
}) {
  return (
    <Button
      type="submit"
      disabled={disabled || pending}
      aria-disabled={disabled || pending}
      className={cn(
        "w-full min-h-11 font-medium text-sm transition-opacity relative",
        className
      )}
      {...props}
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          <Loader2
            aria-hidden="true"
            size={16}
            strokeWidth={1.5}
            className="animate-spin"
          />
          <span>Please wait...</span>
        </span>
      ) : (
        children
      )}
    </Button>
  );
}

