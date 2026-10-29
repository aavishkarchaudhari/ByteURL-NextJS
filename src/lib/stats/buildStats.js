import { siteConfig } from "@/config/site";

export function buildStats(config = siteConfig) {
  if (Array.isArray(config.statsRow)) {
    return config.statsRow
      .filter((item) => (item.condition ? item.condition(config) : true))
      .map((item) => ({
        id: item.id,
        numericValue:
          typeof item.getValue === "function"
            ? item.getValue(config)
            : item.numericValue,
        suffix: item.suffix || "",
        label: item.label,
        tag: item.tag,
      }))
      .filter(
        (stat) =>
          typeof stat.numericValue === "number" && !Number.isNaN(stat.numericValue)
      );
  }

  // Fallback if statsRow array is absent
  const freePlan = config.plans?.list?.find((p) => p.id === "free");
  const freePlanLimit = freePlan?.activeLinks ?? 50;
  const rolesCount = Array.isArray(config.roles) ? config.roles.length : 4;
  const linkControls = Array.isArray(config.linkControlsList)
    ? config.linkControlsList.length
    : 4;

  const stats = [
    {
      id: "free-links",
      numericValue: freePlanLimit,
      suffix: "",
      label: "Active links on Free plan",
      tag: "Proposed",
    },
    {
      id: "roles",
      numericValue: rolesCount,
      suffix: "",
      label: "Workspace roles",
    },
    {
      id: "link-controls",
      numericValue: linkControls,
      suffix: "",
      label: "Link control options",
    },
  ];

  const latency = config.measuredLatency ?? config.features?.measuredLatency;
  if (typeof latency === "number" && !Number.isNaN(latency)) {
    stats.push({
      id: "latency",
      numericValue: latency,
      suffix: "ms",
      label: "p95 redirect latency",
    });
  }

  return stats;
}
