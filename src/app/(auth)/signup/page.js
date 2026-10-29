import { Suspense } from "react";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata = {
  title: "Sign Up",
  description: "Create your ByteURL account.",
};

async function SignupContentWrapper({ searchParams }) {
  const resolvedParams = searchParams ? await searchParams : {};
  const url = typeof resolvedParams.url === "string" ? resolvedParams.url : "";
  return <SignupForm initialUrl={url} />;
}

export default function SignupPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-80 rounded-xl bg-secondary/30 animate-pulse" />
      }
    >
      <SignupContentWrapper searchParams={searchParams} />
    </Suspense>
  );
}

