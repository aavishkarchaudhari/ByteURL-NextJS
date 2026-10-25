export const siteConfig = {
  brand: {
    name: "ByteURL",
    tagline: "Short links. Sharper insight.",
    creator: "ByteURL Team",
  },
  domains: {
    app: "byteurl.dev",
    shortDomain: process.env.NEXT_PUBLIC_SHORT_DOMAIN || "byte.ly",
  },
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080",
  },
  plans: {
    status: "proposed",
    free: {
      id: "free",
      name: "Free",
      status: "proposed",
      price: "$0",
      cadence: "Forever free",
      activeLinks: 50,
      trackedClicksPerMonth: 5000,
      analyticsHistoryDays: 30,
      teamMembers: 1,
      apiRateLimitPerMinute: 60,
    },
    pro: {
      id: "pro",
      name: "Pro",
      status: "proposed",
      price: "$19",
      cadence: "Billed monthly",
      activeLinks: 1000,
      trackedClicksPerMonth: 100000,
      analyticsHistoryMonths: 12,
      teamMembers: 5,
      apiRateLimitPerMinute: 300,
    },
    business: {
      id: "business",
      name: "Business",
      status: "proposed",
      price: "$79",
      cadence: "Billed monthly",
      activeLinks: 10000,
      trackedClicksPerMonth: 1000000,
      analyticsHistoryMonths: 36,
      teamMembers: 25,
      apiRateLimitPerMinute: 1000,
    },
  },
  features: {
    analytics: false,
    smartRouting: false,
    linkSafety: false,
    aiInsights: false,
    customAliases: false,
    qrCodes: false,
    passwordLinks: false,
    linkExpiry: false,
    utmBuilder: false,
    bulkCsv: false,
    webhooks: false,
    restApi: false,
  },
  navLinks: [
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Docs", href: "/#docs" },
    { label: "FAQ", href: "/#faq" },
  ],
  footerLinks: [
    {
      category: "Product",
      links: [
        { label: "Features", href: "/#features" },
        { label: "Pricing", href: "/#pricing" },
        { label: "Docs", href: "/#docs" },
      ],
    },
    {
      category: "Developers",
      links: [
        { label: "API Reference", href: "/#api" },
        { label: "Webhooks", href: "/#webhooks" },
      ],
    },
    {
      category: "Legal",
      links: [
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
      ],
    },
    {
      category: "Connect",
      links: [
        { label: "GitHub", href: "https://github.com" },
        { label: "LinkedIn", href: "https://linkedin.com" },
        { label: "X", href: "https://x.com" },
      ],
    },
  ],
};

export function isFeatureEnabled(key) {
  return Boolean(siteConfig.features[key]);
}
