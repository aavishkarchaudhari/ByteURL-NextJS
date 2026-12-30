import { Suspense } from "react";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Reset Password",
  description: "Set a new password for your ByteURL account.",
};

async function ResetPasswordWrapper({ searchParams }) {
  const resolvedParams = searchParams ? await searchParams : {};
  const token = typeof resolvedParams.token === "string" ? resolvedParams.token : "";
  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({ searchParams }) {
  if (!siteConfig.features.auth.resetPassword) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-80 rounded-xl bg-secondary/30 animate-pulse" />
      }
    >
      <ResetPasswordWrapper searchParams={searchParams} />
    </Suspense>
  );
}

