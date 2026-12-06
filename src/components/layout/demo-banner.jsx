import { siteConfig } from "@/config/site";

export function DemoBanner() {
  if (siteConfig.api.mode === "live") {
    return null;
  }

  if (siteConfig.api.mode === "mock") {
    return (
      <div
        className="border-amber/30 bg-amber-tint text-amber-text px-4 py-3 text-sm font-medium"
        role="status"
      >
        Demo mode: using local sample data instead of the live API.
      </div>
    );
  }

  return (
    <div
      className="border-destructive/30 bg-destructive/10 text-destructive px-4 py-3 text-sm font-medium"
      role="alert"
    >
      Invalid API mode configuration. Set NEXT_PUBLIC_API_MODE to live.
    </div>
  );
}
