import { Suspense } from "react";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = {
  title: "Forgot Password",
  description: "Request a password reset link for your ByteURL account.",
};

export default function ForgotPasswordPage() {
  if (!siteConfig.features.auth.forgotPassword) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-80 rounded-xl bg-secondary/30 animate-pulse" />
      }
    >
      <ForgotPasswordForm />
    </Suspense>
  );
}

