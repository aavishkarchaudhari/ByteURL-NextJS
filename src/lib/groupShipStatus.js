import { siteConfig } from "@/config/site";

/**
 * Given an array of items each with a featureFlag key, returns:
 *   "all"   - every item in the group is unshipped (flag false/absent)
 *   "mixed" - some are shipped, some are not
 *   "ready" - every item is shipped
 *
 * Used to decide whether to show per-item "Soon" badges or a single group note.
 */
export function groupShipStatus(items) {
  if (!Array.isArray(items) || items.length === 0) return "ready";
  const shipped = items.filter((item) =>
    Boolean(siteConfig.features?.[item.featureFlag])
  ).length;
  if (shipped === 0) return "all";
  if (shipped === items.length) return "ready";
  return "mixed";
}

