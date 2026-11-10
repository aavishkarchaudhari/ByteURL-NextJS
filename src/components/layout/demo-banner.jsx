import { siteConfig } from "@/config/site";

export function DemoBanner() {
  if (siteConfig.api.mode === "mock") {
    return (
      <div
        className="border-amber/30 bg-amber-tint text-amber-text px-4 py-3 text-sm font-medium"
        role="status"
      >
        Demo mode: no real account is created and short links do not redirect
        yet.
      </div>
    );
  }

  if (siteConfig.api.mode === "live") {
    return (
      <div
        className="border-destructive/30 bg-destructive/10 text-destructive px-4 py-3 text-sm font-medium"
        role="alert"
      >
        Live backend mode is not configured. Set NEXT_PUBLIC_API_MODE to mock
        for this demo.
      </div>
    );
  }

  return (
    <div
      className="border-destructive/30 bg-destructive/10 text-destructive px-4 py-3 text-sm font-medium"
      role="alert"
    >
      Invalid API mode configuration. Set NEXT_PUBLIC_API_MODE to mock for this
      demo.
    </div>
  );
}
