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
      <Label htmlFor={inputId} className="text-sm font-medium text-foreground">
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
            "min-h-11 text-base md:text-sm bg-background border-border",
            error && "border-destructive focus-visible:ring-destructive/30",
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

