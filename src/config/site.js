const apiMode = process.env.NEXT_PUBLIC_API_MODE || "mock";
const mockLinksFeatureOverride = apiMode === "mock";

export const siteConfig = {
  brand: {
    name: "ByteURL",
    tagline: "Short links. Sharper insight.",
    description:
      "ByteURL turns long URLs into fast, trackable links with smart routing and built-in safety checks.",
    year: 2026,
    creator: {
      name: "Aavishkar Chaudhari",
      url: "https://github.com/aavishkarchaudhari",
      avatar: "/avatar.png",
    },
  },
  domains: {
    app: "byteurl.dev",
    shortDomain: process.env.NEXT_PUBLIC_SHORT_DOMAIN || "byte.ly",
  },
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080",
    mode: apiMode,
  },
  routes: {
    home: "/",
    login: "/login",
    signup: "/signup",
    forgotPassword: "/forgot-password",
    resetPassword: "/reset-password",
    app: "/app",
    workspaceSettings: "/app/settings/workspace",
    memberSettings: "/app/settings/members",
    profileSettings: "/app/settings/profile",
    links: "/app/links",
  },
  announcement: {
    enabled: false,
    text: "Early access: building in public. Follow the journey on GitHub.",
    link: {
      label: "Star the repo",
      href: "https://github.com/aavishkarchaudhari/ByteURL-NextJS",
    },
  },
  plans: {
    status: "proposed",
    list: [
      {
        id: "free",
        name: "Free",
        featured: false,
        price: "$0",
        cadence: "Forever free",
        cta: { label: "Start free", href: "/signup" },
        activeLinks: 50,
        trackedClicksPerMonth: 5_000,
        analyticsHistoryLabel: "30 days",
        teamMembers: 1,
        extras: ["Core features"],
      },
      {
        id: "pro",
        name: "Pro",
        featured: true,
        price: "$19",
        cadence: "Billed monthly",
        cta: { label: "Choose Pro", href: "/signup?plan=pro" },
        activeLinks: 1_000,
        trackedClicksPerMonth: 100_000,
        analyticsHistoryLabel: "12 months",
        teamMembers: 5,
        extras: ["Smart routing", "AI insights"],
      },
      {
        id: "business",
        name: "Business",
        featured: false,
        price: "$79",
        cadence: "Billed monthly",
        cta: { label: "Choose Business", href: "/signup?plan=business" },
        activeLinks: 10_000,
        trackedClicksPerMonth: 1_000_000,
        analyticsHistoryLabel: "36 months",
        teamMembers: 25,
        extras: ["Everything in Pro", "Audit log"],
      },
    ],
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
    customDomains: false,
    auditLog: false,
    workspaces: false,
    links: mockLinksFeatureOverride,
    razorpay: false,
    measuredLatency: null,
    auth: {
      login: true,
      signup: true,
      forgotPassword: true,
      resetPassword: true,
    },
  },
  linkRules: {
    destinationMaxLength: 2_048,
    aliasMinLength: 3,
    aliasMaxLength: 64,
    titleMaxLength: 120,
    tagsMaxCount: 10,
    tagMaxLength: 32,
    reservedAliases: [
      "admin",
      "api",
      "app",
      "auth",
      "login",
      "logout",
      "settings",
      "signup",
    ],
  },
  appNavItems: [
    { label: "Overview", href: "/app", feature: null },
    { label: "Links", href: null, feature: "links" },
    { label: "Analytics", href: null, feature: "analytics" },
    { label: "Billing", href: null, feature: "razorpay" },
    { label: "Safety", href: null, feature: "linkSafety" },
    { label: "Insights", href: null, feature: "aiInsights" },
  ],
  stats: [
    { value: "3.5T+", label: "Unique short codes (7-char Base62)" },
    { value: "0", label: "Raw IP addresses stored" },
    { value: "4", label: "Smart routing rule types" },
  ],
  roles: ["Owner", "Admin", "Member", "Viewer"],
  navLinks: [
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/#pricing" },
    { label: "FAQ", href: "/#faq" },
  ],
  footerLinks: [
    {
      category: "Product",
      links: [
        { label: "Features", href: "/#features" },
        { label: "Pricing", href: "/#pricing" },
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
        { label: "GitHub", href: "https://github.com/aavishkarchaudhari" },
        { label: "LinkedIn", href: "https://linkedin.com" },
        { label: "X", href: "https://x.com" },
      ],
    },
  ],
  faqItems: [
    {
      question: "What is ByteURL?",
      answer:
        "A link platform that shortens URLs and adds analytics, smart routing, and safety checks.",
    },
    {
      question: "Is there a free plan?",
      answer:
        "Yes. The Free plan includes 50 active links and 5,000 tracked clicks per month.",
    },
    {
      question: "Do you store my visitors' IP addresses?",
      answer:
        "No. Visitor identity is a salted hash that rotates daily, and raw IPs are never stored.",
    },
    {
      question: "Can I use my own domain?",
      answer: "Not yet. Custom domains are on the roadmap.",
    },
    {
      question: "What happens when a link expires or is flagged?",
      answer: "It stops redirecting immediately, and its owner is notified.",
    },
    {
      question: "How long is my analytics data retained?",
      answer:
        "The Free plan retains 30 days. Pro retains 12 months. Business retains 36 months.",
    },
    {
      question: "Are AI insights required?",
      answer:
        "No. AI insights are an optional Pro feature. They provide weekly summaries and anomaly alerts, but everything else works without them.",
    },
  ],
  roadmap: {
    shipped: [],
    building: [
      "Core link shortening",
      "Click analytics",
      "Link safety scans",
    ],
    planned: [
      "Smart routing",
      "Custom domains (on the roadmap)",
      "AI insights",
      "Team workspaces",
    ],
  },
};

export function isFeatureEnabled(key) {
  return Boolean(siteConfig.features[key]);
}
