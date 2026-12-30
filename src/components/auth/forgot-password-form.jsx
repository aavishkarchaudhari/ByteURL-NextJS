"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { requestPasswordReset } from "@/lib/auth/authService";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { forgotPasswordSchema } from "@/lib/validation/forgotPassword";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";
import { FormAlert } from "./form-alert";
import { Button } from "@/components/ui/button";

export function ForgotPasswordForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(data) {
    setServerError(null);

    try {
      await requestPasswordReset({
        email: data.email.trim(),
      });
      setIsSubmitted(true);
    } catch (err) {
      const message = getErrorMessage(err);
      setServerError({
        message,
        correlationId: getUserFacingReferenceId(err),
      });
      document.getElementById("forgot-server-alert")?.focus();
    }
  }

  if (isSubmitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full text-center space-y-5 py-2"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e7eece] text-[#4a6900]">
          <MailCheck aria-hidden="true" size={24} strokeWidth={1.6} />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#171815]">
            Check your <em className="italic font-normal text-[#79ad00]">email.</em>
          </h1>
          <p className="text-sm text-[#3b3d35] leading-relaxed">
            If an account exists for that email, a reset link has been sent.
          </p>
        </div>
        <div className="pt-2">
          <Button
            asChild
            variant="outline"
            className="w-full min-h-11 rounded-full border-[#171815]/15 bg-white/80 hover:bg-white text-[#171815]"
          >
            <Link href={siteConfig.routes.login}>Return to log in</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-3 py-1 text-xs font-medium text-[#1f2414] mb-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#8cc600]" />
          Account recovery
        </span>
        <h1 className="font-display text-3xl sm:text-[38px] font-medium leading-[1.08] tracking-[-0.035em] text-[#171815]">
          Reset your <em className="italic font-normal text-[#79ad00]">password.</em>
        </h1>
        <p className="text-sm text-[#3b3d35]">
          Enter your account email to receive a password reset link.
        </p>
      </div>

      {serverError && (
        <div id="forgot-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="forgot-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="pt-2">
          <SubmitButton pending={isSubmitting}>
            Send reset link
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

