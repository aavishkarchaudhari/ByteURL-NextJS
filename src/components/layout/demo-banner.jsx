import { siteConfig } from "@/config/site";

export function DemoBanner() {
  if (siteConfig.api.mode === "live" || siteConfig.api.mode === "mock") {
    return null;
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
