import { siteConfig } from "@/config/site";

export function getShortBaseUrl() {
  if (siteConfig.domains.shortDomain) {
    const domain = siteConfig.domains.shortDomain
      .replace(/^https?:\/\//, "")
      .replace(/\/+$/, "");
    const protocol =
      domain.startsWith("localhost") || domain.startsWith("127.0.0.1")
        ? "http"
        : "https";
    return `${protocol}://${domain}`;
  }

  return siteConfig.url.replace(/\/+$/, "");
}

export function getShortDisplayHost() {
  try {
    return new URL(getShortBaseUrl()).host;
  } catch {
    return getShortBaseUrl().replace(/^https?:\/\//, "");
  }
}

export function buildShortUrl(linkOrCode) {
  const rawCode =
    typeof linkOrCode === "string"
      ? linkOrCode
      : linkOrCode?.code || linkOrCode?.alias || "";
  const encodedCode = encodeURIComponent(rawCode);

  return `${getShortBaseUrl()}/${encodedCode}`;
}
