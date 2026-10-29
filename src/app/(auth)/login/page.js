import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Log In",
  description: "Log in to your ByteURL account.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-80 rounded-xl bg-secondary/30 animate-pulse" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}

