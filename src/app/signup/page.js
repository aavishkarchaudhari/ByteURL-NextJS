import { Suspense } from "react";
import { SignupContent } from "./signup-content";

export const metadata = {
  title: "Sign Up",
  description: "Create your ByteURL account.",
};

export default function SignupPage() {
  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Sign Up</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Account creation placeholder. Reading query parameters without API
        calls.
      </p>
      <Suspense
        fallback={
          <p className="text-muted-foreground mt-4 text-sm">
            Loading parameter...
          </p>
        }
      >
        <SignupContent />
      </Suspense>
    </div>
  );
}
