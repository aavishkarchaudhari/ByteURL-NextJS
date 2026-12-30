"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { getSafeRedirect } from "@/lib/auth/safeRedirect";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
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
          correlationId: null,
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
        correlationId: getUserFacingReferenceId(err),
      });
      document.getElementById("login-server-alert")?.focus();
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Segmented Log in / Sign up switcher */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 rounded-full border border-[#171815]/10 bg-white/60 p-1"
      >
        <span
          role="tab"
          aria-selected="true"
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#171815] text-xs font-medium text-[#f5efe6] shadow-2xs"
        >
          Log in
        </span>
        <Link
          role="tab"
          aria-selected="false"
          href={
            nextParam
              ? `${siteConfig.routes.signup}?next=${encodeURIComponent(nextParam)}`
              : siteConfig.routes.signup
          }
          className="inline-flex min-h-9 items-center justify-center rounded-full text-xs font-medium text-[#4a4d44] hover:text-[#171815] transition-colors"
        >
          Sign up
        </Link>
      </div>

      <div className="space-y-1.5 text-center sm:text-left">
        <h1 className="font-display text-3xl sm:text-[38px] font-medium leading-[1.08] tracking-[-0.035em] text-[#171815]">
          Welcome <em className="italic font-normal text-[#79ad00]">back.</em>
        </h1>
        <p className="text-sm text-[#3b3d35]">
          Enter your credentials to access your ByteURL account.
        </p>
      </div>

      {serverError && (
        <div id="login-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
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

        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          labelAction={
            siteConfig.features.auth.forgotPassword ? (
              <Link
                href={siteConfig.routes.forgotPassword}
                className="text-xs font-medium text-[#4a6900] hover:underline"
              >
                Forgot password?
              </Link>
            ) : undefined
          }
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="pt-2">
          <SubmitButton pending={isSubmitting}>Log in</SubmitButton>
        </div>
      </form>

      <div className="text-center text-xs text-[#4a4d44] pt-1">
        Don&apos;t have an account?{" "}
        <Link
          href={
            nextParam
              ? `${siteConfig.routes.signup}?next=${encodeURIComponent(nextParam)}`
              : siteConfig.routes.signup
          }
          className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
        >
          Sign up free
        </Link>
      </div>
    </div>
  );
}
