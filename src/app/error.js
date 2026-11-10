"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-border/80 bg-card p-8 text-center shadow-card">
        <div className="mx-auto mb-4 inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-700">
          Unexpected Error
        </div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We encountered an unexpected problem while processing this page. You can
          try reloading or return to the main dashboard.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] px-6"
          >
            Try again
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-[44px] px-6"
          >
            <Link href={siteConfig.routes.home}>Return to home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
