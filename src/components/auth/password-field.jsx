"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";

export const PasswordField = React.forwardRef(function PasswordField(
  {
    id,
    label = "Password",
    labelAction,
    error,
    hint,
    className,
    inputClassName,
    autoComplete = "current-password",
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = React.useState(false);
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
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={inputId} className="text-sm font-medium text-[#171815]">
          {label}
        </Label>
        {labelAction}
      </div>
      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <div className="relative">
        <Input
          id={inputId}
          ref={ref}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          className={cn(
            "min-h-11 rounded-xl pr-12 text-base md:text-sm bg-white/85 border-[#171815]/12 text-[#171815] placeholder:text-[#686b61] shadow-2xs transition-colors focus-visible:border-[#8cc600]/80 focus-visible:ring-2 focus-visible:ring-[#8cc600]/20",
            error && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
            inputClassName
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-pressed={showPassword}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-0 top-0 h-full min-h-11 min-w-11 px-3.5 flex items-center justify-center text-[#5c5f55] hover:text-[#171815] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8cc600] rounded-r-xl transition-colors cursor-pointer"
        >
          {showPassword ? (
            <EyeOff aria-hidden="true" size={18} strokeWidth={1.5} />
          ) : (
            <Eye aria-hidden="true" size={18} strokeWidth={1.5} />
          )}
        </button>
      </div>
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

