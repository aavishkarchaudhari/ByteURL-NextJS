import { siteConfig } from "@/config/site";

export function buildShortUrl(alias) {
  const domain =
    siteConfig.domains.shortDomain || new URL(siteConfig.url).host;
  return `https://${domain}/${encodeURIComponent(alias)}`;
}
