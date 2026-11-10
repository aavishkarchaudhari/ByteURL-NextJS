import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: `Page Not Found | ${siteConfig.brand.name}`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-border/80 bg-card p-8 text-center shadow-card">
        <div className="mx-auto mb-4 inline-flex items-center rounded-full bg-olive-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-olive-700">
          404 Error
        </div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The link you followed may be broken or the page may have been moved.
          Double-check the URL or return to safety.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild className="min-h-[44px] px-6">
            <Link href={siteConfig.routes.home}>Return to home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

