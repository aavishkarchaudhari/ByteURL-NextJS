import { siteConfig } from "@/config/site";

export function buildShortUrl(linkOrCode) {
  if (
    linkOrCode &&
    typeof linkOrCode === "object" &&
    typeof linkOrCode.shortUrl === "string" &&
    linkOrCode.shortUrl &&
    !siteConfig.domains.shortDomain
  ) {
    return linkOrCode.shortUrl;
  }

  const rawCode =
    typeof linkOrCode === "string"
      ? linkOrCode
      : linkOrCode?.code || linkOrCode?.alias || "";
  const encodedCode = encodeURIComponent(rawCode);

  if (siteConfig.domains.shortDomain) {
    const domain = siteConfig.domains.shortDomain.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    const protocol = domain.startsWith("localhost") || domain.startsWith("127.0.0.1")
      ? "http"
      : "https";
    return `${protocol}://${domain}/${encodedCode}`;
  }

  const apiBase = (siteConfig.api.baseUrl || "").replace(/\/+$/, "");
  if (apiBase) {
    return `${apiBase}/${encodedCode}`;
  }

  const host = new URL(siteConfig.url).host;
  return `https://${host}/${encodedCode}`;
}
