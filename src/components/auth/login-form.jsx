"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { getSafeRedirect } from "@/lib/auth/safeRedirect";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { loginSchema } from "@/lib/validation/login";
import { FormField } from "./form-field";
import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";
import { FormAlert } from "./form-alert";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, isLoading } = useAuth();
  const [serverError, setServerError] = useState(null);

  const nextParam = searchParams ? searchParams.get("next") : null;
  const safeNext = getSafeRedirect(nextParam, siteConfig.routes.appHome);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(safeNext);
    }
  }, [isLoading, isAuthenticated, safeNext, router]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data) {
    setServerError(null);

    try {
      await login({
        email: data.email,
        password: data.password,
      });
      router.push(safeNext);
    } catch (err) {
      if (err?.status === 401 || err?.code === "AUTH_INVALID_CREDENTIALS") {
        setServerError({
          message: "Email or password is incorrect.",
          correlationId: err?.correlationId,
        });
        document.getElementById("login-server-alert")?.focus();
        return;
      }

      if (err?.fieldErrors && Array.isArray(err.fieldErrors) && err.fieldErrors.length > 0) {
        let mappedAny = false;
        err.fieldErrors.forEach(({ field, message }) => {
          if (field === "email" || field === "password") {
            setError(field, { type: "server", message });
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
      document.getElementById("login-server-alert")?.focus();
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome back
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Enter your credentials to access your ByteURL account.
        </p>
      </div>

      {serverError && (
        <div id="login-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
            className="mb-4"
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="sr-only">Password options</span>
            <Link
              href={siteConfig.routes.forgotPassword}
              className="text-xs font-medium text-olive hover:underline ml-auto"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordField
            id="login-password"
            label="Password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
        </div>

        <div className="pt-2">
          <SubmitButton pending={isSubmitting}>Log in</SubmitButton>
        </div>
      </form>

      <div className="text-center text-xs text-[var(--text-secondary)] pt-2">
        Don&apos;t have an account?{" "}
        <Link
          href={
            nextParam
              ? `${siteConfig.routes.signup}?next=${encodeURIComponent(nextParam)}`
              : siteConfig.routes.signup
          }
          className="font-medium text-olive hover:underline"
        >
          Sign up
        </Link>
      </div>
    </div>
  );
}
