"use client";

import { useSearchParams } from "next/navigation";

export function SignupContent() {
  const searchParams = useSearchParams();
  const urlParam = searchParams.get("url");

  return (
    <div className="border-border mt-6 rounded-lg border p-6 shadow-sm">
      <p className="text-foreground text-sm font-medium">
        Target URL:{" "}
        <span className="text-primary font-mono" data-testid="signup-url-param">
          {urlParam ? urlParam : "None provided"}
        </span>
      </p>
    </div>
  );
}
