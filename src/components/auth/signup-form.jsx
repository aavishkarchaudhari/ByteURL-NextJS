"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { siteConfig } from "@/config/site";
import { signup } from "@/lib/auth/authService";
import { getSafeRedirect } from "@/lib/auth/safeRedirect";
import { getErrorMessage } from "@/lib/api/errorMessages";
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
  const [serverError, setServerError] = useState(null);

  const urlParam = initialUrl || (searchParams ? searchParams.get("url") : "") || "";
  const nextParam = searchParams ? searchParams.get("next") : null;
  const safeNext = getSafeRedirect(nextParam, siteConfig.routes.appHome);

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
      name: "",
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
        name: data.name.trim(),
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
      if (
        err.status === 409 ||
        err.code === "SIGNUP_EMAIL_TAKEN" ||
        err.code === "AUTH_EMAIL_EXISTS"
      ) {
        setError("email", {
          type: "server",
          message: "This email is already registered.",
        });
        return;
      }

      if (err.fieldErrors && Array.isArray(err.fieldErrors)) {
        err.fieldErrors.forEach(({ field, message }) => {
          if (
            field === "name" ||
            field === "email" ||
            field === "password" ||
            field === "terms"
          ) {
            setError(field, { type: "server", message });
          }
        });
        return;
      }

      const message = getErrorMessage(err.code, err.correlationId);
      setServerError({
        message,
        correlationId: err.correlationId,
      });
      document.getElementById("signup-server-alert")?.focus();
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Create your account
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Get started with free short links and click metrics.
        </p>
      </div>

      {/* Hero URL handoff card */}
      <HeroUrlCard url={urlParam} />

      {serverError && (
        <div id="signup-server-alert" tabIndex={-1} className="outline-none">
          <FormAlert
            message={serverError.message}
            correlationId={serverError.correlationId}
            className="mb-4"
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="signup-name"
          label="Full name"
          autoComplete="name"
          placeholder="Jane Doe"
          error={errors.name?.message}
          {...register("name")}
        />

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
                className="mt-0.5"
              />
              <div className="space-y-1">
                <label
                  htmlFor="signup-terms"
                  className="text-xs text-[var(--text-secondary)] font-normal cursor-pointer leading-relaxed select-none"
                >
                  I agree to the terms of service and privacy policy.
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

      <div className="text-center text-xs text-[var(--text-secondary)] pt-2">
        Already have an account?{" "}
        <Link
          href={
            nextParam
              ? `${siteConfig.routes.login}?next=${encodeURIComponent(nextParam)}`
              : siteConfig.routes.login
          }
          className="font-medium text-olive hover:underline"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
