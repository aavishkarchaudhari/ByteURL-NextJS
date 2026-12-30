"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { getSafeRedirect } from "@/lib/auth/safeRedirect";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { signupSchema } from "@/lib/validation/signup";
import { FormField } from "./form-field";
import { PasswordField } from "./password-field";
import { PasswordStrength } from "./password-strength";
import { SubmitButton } from "./submit-button";
import { FormAlert } from "./form-alert";
import { HeroUrlCard, getValidatedHeroUrl } from "./hero-url-card";
import { Checkbox } from "@/components/ui/checkbox";

export function SignupForm({ initialUrl = "" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signup, isAuthenticated, isLoading } = useAuth();
  const [serverError, setServerError] = useState(null);

  const urlParam =
    initialUrl || (searchParams ? searchParams.get("url") : "") || "";
  const nextParam = searchParams ? searchParams.get("next") : null;
  const safeNext = getSafeRedirect(nextParam, siteConfig.routes.links);

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;
    const validHeroUrl = getValidatedHeroUrl(urlParam);
    if (validHeroUrl) {
      const params = new URLSearchParams();
      params.set("create", "1");
      params.set("url", validHeroUrl);
      router.replace(`${siteConfig.routes.links}?${params.toString()}`);
    } else {
      router.replace(safeNext);
    }
  }, [isLoading, isAuthenticated, urlParam, safeNext, router]);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
      terms: false,
    },
  });

  const passwordValue = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });

  async function onSubmit(data) {
    setServerError(null);

    try {
      await signup({
        email: data.email.trim(),
        password: data.password,
      });

      const validHeroUrl = getValidatedHeroUrl(urlParam);
      if (validHeroUrl) {
        const params = new URLSearchParams();
        params.set("create", "1");
        params.set("url", validHeroUrl);
        router.push(`${siteConfig.routes.links}?${params.toString()}`);
      } else {
        router.push(safeNext);
      }
    } catch (err) {
      if (err?.isExistingAccountConflict) {
        setServerError({
          message:
            "An account with this email may already exist. Please log in with your password or reset it.",
          correlationId: null,
        });
        document.getElementById("signup-server-alert")?.focus();
        return;
      }

      if (err?.fieldErrors && Array.isArray(err.fieldErrors) && err.fieldErrors.length > 0) {
        let mappedAny = false;
        err.fieldErrors.forEach(({ field, message }) => {
          if (field === "email" || field === "password" || field === "terms") {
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
      document.getElementById("signup-server-alert")?.focus();
    }
  }

  return (
    <div className="w-full space-y-5">
      {/* Segmented Log in / Sign up switcher */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 rounded-full border border-[#171815]/10 bg-white/60 p-1"
      >
        <Link
          role="tab"
          aria-selected="false"
          href={
            nextParam
              ? `${siteConfig.routes.login}?next=${encodeURIComponent(nextParam)}`
              : siteConfig.routes.login
          }
          className="inline-flex min-h-9 items-center justify-center rounded-full text-xs font-medium text-[#4a4d44] hover:text-[#171815] transition-colors"
        >
          Log in
        </Link>
        <span
          role="tab"
          aria-selected="true"
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#171815] text-xs font-medium text-[#f5efe6] shadow-2xs"
        >
          Sign up
        </span>
      </div>

      <div className="space-y-1.5 text-center sm:text-left">
        <h1 className="font-display text-3xl sm:text-[38px] font-medium leading-[1.08] tracking-[-0.035em] text-[#171815]">
          Create your <em className="italic font-normal text-[#79ad00]">account.</em>
        </h1>
        <p className="text-sm text-[#3b3d35]">
          Free account with 100 links and 365-day analytics retention.
        </p>
      </div>

      <HeroUrlCard url={urlParam} />

      {serverError && (
        <div id="signup-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="signup-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="space-y-1">
          <PasswordField
            id="signup-password"
            label="Password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordStrength password={passwordValue} />
        </div>

        <Controller
          name="terms"
          control={control}
          render={({ field }) => (
            <div className="flex items-start gap-2.5 pt-1">
              <Checkbox
                id="signup-terms"
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-invalid={errors.terms ? "true" : "false"}
                aria-describedby={errors.terms ? "terms-error" : undefined}
                className="mt-0.5 bg-white/85"
              />
              <div className="space-y-1">
                <label
                  htmlFor="signup-terms"
                  className="text-xs text-[#3b3d35] font-normal cursor-pointer leading-relaxed select-none"
                >
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-medium text-[#171815] underline decoration-[#8cc600] underline-offset-4 hover:text-[#4a6900]"
                  >
                    terms of service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="font-medium text-[#171815] underline decoration-[#8cc600] underline-offset-4 hover:text-[#4a6900]"
                  >
                    privacy policy
                  </Link>
                  .
                </label>
                {errors.terms && (
                  <p
                    id="terms-error"
                    className="text-xs font-medium text-destructive"
                    role="alert"
                  >
                    {errors.terms.message}
                  </p>
                )}
              </div>
            </div>
          )}
        />

        <div className="pt-2">
          <SubmitButton pending={isSubmitting}>Create account</SubmitButton>
        </div>
      </form>

      <div className="text-center text-xs text-[#4a4d44] pt-1">
        Already have an account?{" "}
        <Link
          href={
            nextParam
              ? `${siteConfig.routes.login}?next=${encodeURIComponent(nextParam)}`
              : siteConfig.routes.login
          }
          className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
