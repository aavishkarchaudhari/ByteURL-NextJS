"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { requestPasswordReset } from "@/lib/auth/authService";
import { getErrorMessage } from "@/lib/api/errorMessages";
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
      const message = getErrorMessage(err.code, err.correlationId);
      setServerError({
        message,
        correlationId: err.correlationId,
      });
      document.getElementById("forgot-server-alert")?.focus();
    }
  }

  if (isSubmitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8 text-center space-y-5 shadow-xs"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-olive/10 text-olive">
          <MailCheck aria-hidden="true" size={24} strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Check your email
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            If an account exists for that email, a reset link has been sent.
          </p>
        </div>
        <div className="pt-2">
          <Button asChild variant="outline" className="w-full min-h-11">
            <Link href={siteConfig.routes.login}>Return to log in</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Reset your password
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Enter your account email to receive a password reset link.
        </p>
      </div>

      {serverError && (
        <div id="forgot-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
            className="mb-4"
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

