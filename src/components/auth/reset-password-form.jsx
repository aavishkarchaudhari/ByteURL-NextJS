"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { resetPassword } from "@/lib/auth/authService";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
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
      <div className="w-full text-center space-y-5 py-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle aria-hidden="true" size={24} strokeWidth={1.6} />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#171815]">
            Invalid reset link
          </h1>
          <p className="text-sm text-[#3b3d35] leading-relaxed">
            This password reset link is missing a valid security token. Please request a new link.
          </p>
        </div>
        <div className="pt-2">
          <Button asChild variant="outline" className="w-full min-h-11 rounded-full border-[#171815]/15 bg-white/80 hover:bg-white">
            <Link href={siteConfig.routes.forgotPassword}>Request reset link</Link>
          </Button>
        </div>
      </div>
    );
  }

  // State 2: Expired or invalid token
  if (isExpiredOrInvalid) {
    return (
      <div className="w-full text-center space-y-5 py-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle aria-hidden="true" size={24} strokeWidth={1.6} />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#171815]">
            Reset link expired
          </h1>
          <p className="text-sm text-[#3b3d35] leading-relaxed">
            This password reset link has expired or is invalid. Please request a new link.
          </p>
        </div>
        <div className="pt-2">
          <Button asChild variant="outline" className="w-full min-h-11 rounded-full border-[#171815]/15 bg-white/80 hover:bg-white">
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
        className="w-full text-center space-y-5 py-2"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e7eece] text-[#4a6900]">
          <CheckCircle aria-hidden="true" size={24} strokeWidth={1.6} />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#171815]">
            Password <em className="italic font-normal text-[#79ad00]">updated.</em>
          </h1>
          <p className="text-sm text-[#3b3d35] leading-relaxed">
            Your password has been reset successfully. You can now log in with your new password.
          </p>
        </div>
        <div className="pt-2">
          <Button asChild className="w-full min-h-11 rounded-full bg-[#171815] text-[#f5efe6] hover:bg-[#262920]">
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
        correlationId: getUserFacingReferenceId(err),
      });
      document.getElementById("reset-server-alert")?.focus();
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-3 py-1 text-xs font-medium text-[#1f2414] mb-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#8cc600]" />
          Security update
        </span>
        <h1 className="font-display text-3xl sm:text-[38px] font-medium leading-[1.08] tracking-[-0.035em] text-[#171815]">
          Set new <em className="italic font-normal text-[#79ad00]">password.</em>
        </h1>
        <p className="text-sm text-[#3b3d35]">
          Please choose a strong password for your account.
        </p>
      </div>

      {serverError && (
        <div id="reset-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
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

      <div className="text-center text-xs text-[#4a4d44] pt-1">
        Remember your password?{" "}
        <Link
          href={siteConfig.routes.login}
          className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}

