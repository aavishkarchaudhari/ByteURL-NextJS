"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";

export const FormField = React.forwardRef(function FormField(
  {
    id,
    label,
    error,
    hint,
    type = "text",
    className,
    inputClassName,
    children,
    ...props
  },
  ref
) {
  const generatedId = React.useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [
    error ? errorId : null,
    hint ? hintId : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={inputId} className="text-sm font-medium text-[#171815]">
        {label}
      </Label>
      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {children ? (
        children({ id: inputId, describedBy, error, ref, ...props })
      ) : (
        <Input
          id={inputId}
          ref={ref}
          type={type}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          className={cn(
            "min-h-11 rounded-xl text-base md:text-sm bg-white/85 border-[#171815]/12 text-[#171815] placeholder:text-[#686b61] shadow-2xs transition-colors focus-visible:border-[#8cc600]/80 focus-visible:ring-2 focus-visible:ring-[#8cc600]/20",
            error && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
            inputClassName
          )}
          {...props}
        />
      )}
      {error && (
        <p
          id={errorId}
          className="text-xs font-medium text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
});

