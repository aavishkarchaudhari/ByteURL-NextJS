"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { resetPassword } from "@/lib/auth/authService";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { resetPasswordSchema } from "@/lib/validation/resetPassword";
import { PasswordField } from "./password-field";
import { PasswordStrength } from "./password-strength";
import { SubmitButton } from "./submit-button";
import { FormAlert } from "./form-alert";
import { Button } from "@/components/ui/button";

export function ResetPasswordForm({ token }) {
  const [isSuccess, setIsSuccess] = useState(false);
  const [isExpiredOrInvalid, setIsExpiredOrInvalid] = useState(
    token === "expired-token" || token === "invalid-token"
  );
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });

  // State 1: Missing token
  if (!token) {
    return (
      <div className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8 text-center space-y-5 shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle aria-hidden="true" size={24} strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Invalid reset link
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            This password reset link is missing a valid security token. Please request a new link.
          </p>
        </div>
        <div className="pt-2">
          <Button asChild variant="outline" className="w-full min-h-11">
            <Link href={siteConfig.routes.forgotPassword}>Request reset link</Link>
          </Button>
        </div>
      </div>
    );
  }

  // State 2: Expired or invalid token
  if (isExpiredOrInvalid) {
    return (
      <div className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8 text-center space-y-5 shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle aria-hidden="true" size={24} strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Reset link expired
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            This password reset link has expired or is invalid. Please request a new link.
          </p>
        </div>
        <div className="pt-2">
          <Button asChild variant="outline" className="w-full min-h-11">
            <Link href={siteConfig.routes.forgotPassword}>Request new reset link</Link>
          </Button>
        </div>
      </div>
    );
  }

  // State 3: Success state
  if (isSuccess) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8 text-center space-y-5 shadow-xs"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--success-tint)] text-[var(--success-text)]">
          <CheckCircle aria-hidden="true" size={24} strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Password updated
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Your password has been reset successfully. You can now log in with your new password.
          </p>
        </div>
        <div className="pt-2">
          <Button asChild className="w-full min-h-11">
            <Link href={siteConfig.routes.login}>Log in with new password</Link>
          </Button>
        </div>
      </div>
    );
  }

  async function onSubmit(data) {
    setServerError(null);

    try {
      await resetPassword({
        token,
        newPassword: data.password,
      });
      setIsSuccess(true);
    } catch (err) {
      if (
        err?.code === "AUTH_RESET_TOKEN_INVALID" ||
        err?.code === "RESET_TOKEN_EXPIRED" ||
        err?.code === "RESET_TOKEN_INVALID"
      ) {
        setIsExpiredOrInvalid(true);
        return;
      }

      if (err?.fieldErrors && Array.isArray(err.fieldErrors) && err.fieldErrors.length > 0) {
        let mappedAny = false;
        err.fieldErrors.forEach(({ field, message }) => {
          if (field === "newPassword" || field === "password") {
            setError("password", { type: "server", message });
            mappedAny = true;
          } else if (field === "confirmPassword") {
            setError("confirmPassword", { type: "server", message });
            mappedAny = true;
          }
        });
        if (mappedAny) return;
      }

      const message = getErrorMessage(err);
      setServerError({
        message,
        correlationId: err?.correlationId,
      });
      document.getElementById("reset-server-alert")?.focus();
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Set new password
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Please choose a strong password for your account.
        </p>
      </div>

      {serverError && (
        <div id="reset-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
            className="mb-4"
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1">
          <PasswordField
            id="reset-password"
            label="New password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordStrength password={passwordValue} />
        </div>

        <PasswordField
          id="reset-confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="pt-2">
          <SubmitButton pending={isSubmitting}>
            Reset password
          </SubmitButton>
        </div>
      </form>

      <div className="text-center text-xs text-[var(--text-secondary)] pt-2">
        Remember your password?{" "}
        <Link
          href={siteConfig.routes.login}
          className="font-medium text-olive hover:underline"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}

