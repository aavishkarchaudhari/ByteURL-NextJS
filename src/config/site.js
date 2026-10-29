import { reservedAliases } from "./reservedAliases.js";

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
    appHome: "/app",
    links: "/app/links",
    appLinks: "/app/links",
    workspaceSettings: "/app/settings/workspace",
    memberSettings: "/app/settings/members",
    profileSettings: "/app/settings/profile",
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
    linkControls: false,
    oneTimeLinks: false,
    tags: false,
    campaigns: false,
    links: mockLinksFeatureOverride,
    razorpay: false,
    measuredLatency: undefined,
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
    aliasMaxLength: 32,
    titleMaxLength: 120,
    tagsMaxCount: 10,
    tagMaxLength: 32,
    reservedAliases,
  },
  linkControlsList: [
    "Password protection",
    "Link expiry",
    "Click limits",
    "One-time redirect",
  ],
  measuredLatency: undefined,
  statsRow: [
    {
      id: "free-links",
      label: "Active links on Free plan",
      tag: "Proposed",
      getValue: (cfg) => cfg.plans?.list?.find((p) => p.id === "free")?.activeLinks ?? 50,
    },
    {
      id: "roles",
      label: "Workspace roles",
      getValue: (cfg) => (Array.isArray(cfg.roles) ? cfg.roles.length : 4),
    },
    {
      id: "link-controls",
      label: "Link control options",
      getValue: (cfg) => (Array.isArray(cfg.linkControlsList) ? cfg.linkControlsList.length : 4),
    },
    {
      id: "latency",
      label: "p95 redirect latency",
      suffix: "ms",
      getValue: (cfg) => cfg.measuredLatency ?? cfg.features?.measuredLatency,
      condition: (cfg) => {
        const val = cfg.measuredLatency ?? cfg.features?.measuredLatency;
        return typeof val === "number" && !Number.isNaN(val);
      },
    },
  ],
  capabilityChips: [
    { label: "Click analytics", icon: "BarChart2", featureFlag: "analytics" },
    { label: "QR codes", icon: "QrCode", featureFlag: "qrCodes" },
    { label: "Link expiry", icon: "Clock", featureFlag: "linkExpiry" },
    { label: "Password protection", icon: "Lock", featureFlag: "passwordLinks" },
    { label: "One-time links", icon: "Zap", featureFlag: "oneTimeLinks" },
    { label: "Bulk CSV", icon: "FileSpreadsheet", featureFlag: "bulkCsv" },
    { label: "UTM builder", icon: "Tag", featureFlag: "utmBuilder" },
    { label: "Tags", icon: "Tags", featureFlag: "tags" },
    { label: "Campaigns", icon: "Layers", featureFlag: "campaigns" },
    { label: "Smart routing", icon: "Route", featureFlag: "smartRouting" },
    { label: "Link safety scans", icon: "ShieldCheck", featureFlag: "linkSafety" },
  ],
  featureTabs: [
    {
      id: "analytics",
      label: "Click analytics",
      icon: "BarChart2",
      title: "Know who clicked, and from where",
      description:
        "Track visitors, countries, devices, and referrers for every link you share.",
      bullets: [
        "Review visitor counts and referrers over configurable time windows.",
        "Inspect geographic distributions by country without storing raw IP addresses.",
        "Filter analytics by individual short links or workspaces.",
      ],
      featureFlag: "analytics",
      preview: "analytics",
    },
    {
      id: "qr-controls",
      label: "QR & link controls",
      icon: "Sliders",
      title: "Protect and control link access",
      description:
        "Set expiration dates, click limits, passwords, and generate touchless QR codes.",
      bullets: [
        "Configure expiration dates and optional click limits for limited-time offers.",
        "Add password protection or one-time redirect rules to sensitive links.",
        "Generate downloadable vector and raster QR codes for offline scanning.",
      ],
      featureFlag: "linkControls",
      preview: "qr-controls",
    },
    {
      id: "routing",
      label: "Smart routing",
      icon: "Route",
      title: "Send every visitor to the right place",
      description:
        "Route traffic by device, country, or split traffic across destinations.",
      bullets: [
        "Deliver iOS and Android users directly to their respective app stores.",
        "Route international visitors to localized regional pages automatically.",
        "Distribute inbound visitors across destinations for staged rollouts.",
      ],
      featureFlag: "smartRouting",
      preview: "routing",
    },
    {
      id: "safety",
      label: "Link safety",
      icon: "ShieldCheck",
      title: "Keep every link clean and operational",
      description:
        "Automated destination checks detect broken targets and suspicious links.",
      bullets: [
        "Verify destination availability before links go live to customers.",
        "Re-scan redirect targets on a regular background schedule.",
        "Flag unreachable or harmful destinations to protect visitor trust.",
      ],
      featureFlag: "linkSafety",
      preview: "safety",
    },
    {
      id: "bulk-utm",
      label: "Bulk CSV & UTM",
      icon: "FileSpreadsheet",
      title: "Manage links and campaign parameters at scale",
      description:
        "Import link batches via CSV and build standardized campaign UTM tags.",
      bullets: [
        "Create and update short links in bulk using structured CSV spreadsheets.",
        "Append UTM campaign parameters cleanly without manual typing errors.",
        "Export workspace links and destination targets whenever needed.",
      ],
      featureFlag: "bulkCsv",
      preview: "bulk-utm",
    },
    {
      id: "campaigns",
      label: "Tags & campaigns",
      icon: "Tags",
      title: "Organize links across teams and projects",
      description:
        "Group related links with custom tags and workspace campaign labels.",
      bullets: [
        "Tag links by channel, department, or content initiative.",
        "Filter workspace tables quickly using multiple assigned tags.",
        "Audit link ownership and performance across organized campaigns.",
      ],
      featureFlag: "campaigns",
      preview: "campaigns",
    },
  ],
  featureCarousel: [
    {
      id: "custom-aliases-qr",
      title: "Custom aliases and QR codes",
      description:
        "Pick a memorable alias and download a scannable QR code in one click.",
      icon: "QrCode",
      statChip: "PNG and SVG",
      featureFlag: "qrCodes",
      preview: "qr",
    },
    {
      id: "password-expiry",
      title: "Password and expiring links",
      description:
        "Protect sensitive links and let campaigns end on their own schedule.",
      icon: "Clock",
      statChip: "Date or click limit",
      featureFlag: "linkExpiry",
      preview: "expiry",
    },
    {
      id: "bulk-csv",
      title: "Bulk CSV",
      description:
        "Create hundreds of links at once and export them whenever you need.",
      icon: "FileSpreadsheet",
      statChip: "Import and export",
      featureFlag: "bulkCsv",
      preview: "bulk",
    },
    {
      id: "utm-campaigns",
      title: "UTM and campaigns",
      description:
        "Group links into campaigns and build UTM parameters without typos.",
      icon: "Tag",
      statChip: "Tag once",
      featureFlag: "utmBuilder",
      preview: "utm",
    },
    {
      id: "workspaces-roles",
      title: "Workspaces and roles",
      description:
        "Invite your team and control who can view, edit or manage links.",
      icon: "Users",
      statChip: "4 roles",
      featureFlag: "workspaces",
      preview: "workspaces",
    },
    {
      id: "smart-routing",
      title: "Smart routing",
      description:
        "Direct visitors to tailored destinations based on device platform or country.",
      icon: "Route",
      statChip: "Device & geo",
      featureFlag: "smartRouting",
      preview: "routing",
    },
  ],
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
