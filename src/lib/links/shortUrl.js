import { siteConfig } from "@/config/site";

export function buildShortUrl(alias) {
  return `https://${siteConfig.domains.shortDomain}/${encodeURIComponent(alias)}`;
}
