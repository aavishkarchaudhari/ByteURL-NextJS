import { reservedAliases } from "./reservedAliases.js";

const apiMode = process.env.NEXT_PUBLIC_API_MODE || "mock";
const mockLinksFeatureOverride = apiMode === "mock";
const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const siteConfig = {
  url: configuredSiteUrl.replace(/\/+$/, ""),
  brand: {
    name: "ByteURL",
    tagline: "Short links. Sharper insight.",
    description:
      "ByteURL turns long URLs into short, manageable links. Analytics, QR codes and smart routing are on the way.",
    eyebrow: "Safe · Smart Links",
    year: 2026,
    creator: {
      name: "Aavishkar Chaudhari",
      url: "https://github.com/aavvishkarchaudhari",
      avatar: "/avatar.png",
    },
  },
  domains: {
    app: "byteurl.dev",
    shortDomain: process.env.NEXT_PUBLIC_SHORT_DOMAIN || "",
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
        features: [
          { label: "Core link shortening", featureFlag: "links" },
          { label: "Custom aliases", featureFlag: "customAliases" },
          { label: "QR codes", featureFlag: "qrCodes" },
        ],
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
        extras: ["Smart routing", "Password protection"],
        features: [
          { label: "Everything in Free", featureFlag: "links" },
          { label: "Smart routing", featureFlag: "smartRouting" },
          { label: "Password protection", featureFlag: "passwordLinks" },
          { label: "Link expiry", featureFlag: "linkExpiry" },
        ],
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
        features: [
          { label: "Everything in Pro", featureFlag: "links" },
          { label: "Team workspaces", featureFlag: "workspaces" },
          { label: "Audit log", featureFlag: "auditLog" },
          { label: "Bulk CSV & UTM", featureFlag: "bulkCsv" },
        ],
      },
    ],
  },
  features: {
    analytics: false,
    smartRouting: false,
    linkSafety: false,
    customAliases: mockLinksFeatureOverride,
    qrCodes: false,
    passwordLinks: false,
    linkExpiry: false,
    utmBuilder: false,
    bulkCsv: false,
    customDomains: false,
    auditLog: false,
    workspaces: mockLinksFeatureOverride,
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
  ],
  stats: [
    { value: "3.5T+", label: "Unique short codes (7-char Base62)" },
    { value: "0", label: "Raw IP addresses stored" },
    { value: "4", label: "Smart routing rule types" },
  ],
  trustItems: [
    {
      id: "backend-redirects",
      icon: "Server",
      title: "Backend-first redirects",
      text: "Redirects are served by the backend, separate from the dashboard.",
      status: "live",
    },
    {
      id: "link-safety",
      icon: "ShieldCheck",
      title: "Link safety scanning",
      text: "Destinations are checked before going live and re-scanned on a schedule.",
      status: "soon",
    },
    {
      id: "workspaces",
      icon: "Users",
      title: "Role-based workspaces",
      text: "Workspaces provide access control across Owner, Admin, Member, and Viewer roles.",
      status: "soon",
    },
    {
      id: "error-reference",
      icon: "AlertCircle",
      title: "Reference IDs for support",
      text: "Clear error messages include a reference ID you can quote to support.",
      status: "soon",
    },
    {
      id: "privacy-ip",
      icon: "Lock",
      title: "Visitor privacy protection",
      text: "No raw IP addresses are stored.",
      status: "hidden",
    },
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
        { label: "FAQ", href: "/#faq" },
      ],
    },
    {
      category: "Legal",
      links: [
        { label: "Privacy", href: null },
        { label: "Terms", href: null },
      ],
    },
    {
      category: "Connect",
      links: [
        {
          label: "LinkedIn",
          href: "https://www.linkedin.com/in/aavishkar-chaudhari",
        },
        {
          label: "GitHub",
          href: "https://github.com/aavvishkarchaudhari",
        },
        {
          label: "Discord",
          href: "https://discord.com/users/Aavishkar208",
        },
      ],
    },
  ],
  socialLinks: [
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/aavishkar-chaudhari",
      color: "#0274b3",
    },
    {
      name: "GitHub",
      href: "https://github.com/aavvishkarchaudhari",
      color: "#24262a",
    },
    {
      name: "Discord",
      href: "https://discord.com/users/Aavishkar208",
      color: "#5865F2",
    },
  ],
  faq: [
    {
      id: "plan-limits",
      question: "What are the plan limits?",
      answer:
        "ByteURL proposes 50 active links and 5,000 tracked clicks per month on Free, 1,000 links on Pro, and 10,000 links on Business. All limits are proposed and subject to change.",
    },
    {
      id: "link-expiry",
      question: "Can I set links to expire?",
      answer:
        "Link expiry is on the roadmap and will allow scheduling link expiration by date or total clicks.",
    },
    {
      id: "password-links",
      question: "Can I protect links with a password?",
      answer:
        "Password protection is in development. When released, you will be able to restrict link access with a secret passphrase.",
    },
    {
      id: "custom-domains",
      question: "Can I use my own domain?",
      answer: "Custom domains are on the roadmap.",
    },
    {
      id: "analytics-history",
      question: "How long is analytics history retained?",
      answer:
        "Analytics history retention is 30 days on Free, 12 months on Pro, and 36 months on Business.",
    },
    {
      id: "link-safety",
      question: "How does link safety work?",
      answer:
        "Link safety verification is in development. Once available, destination links will be scanned for malicious targets before redirection.",
    },
  ],
  faqItems: [
    {
      question: "What are the plan limits?",
      answer:
        "ByteURL proposes 50 active links and 5,000 tracked clicks per month on Free, 1,000 links on Pro, and 10,000 links on Business. All limits are proposed and subject to change.",
    },
    {
      question: "Can I set links to expire?",
      answer:
        "Link expiry is on the roadmap and will allow scheduling link expiration by date or total clicks.",
    },
    {
      question: "Can I protect links with a password?",
      answer:
        "Password protection is in development. When released, you will be able to restrict link access with a secret passphrase.",
    },
    {
      question: "Can I use my own domain?",
      answer: "Custom domains are on the roadmap.",
    },
    {
      question: "How long is analytics history retained?",
      answer:
        "Analytics history retention is 30 days on Free, 12 months on Pro, and 36 months on Business.",
    },
    {
      question: "How does link safety work?",
      answer:
        "Link safety verification is in development. Once available, destination links will be scanned for malicious targets before redirection.",
    },
  ],
  finalCta: {
    eyebrow: "Get Started",
    title: "Create your first short link.",
    description: "Paste a long destination URL and share your link in seconds.",
  },
  gettingStartedChecklist: [
    {
      id: "create-link",
      title: "Create your first link",
      description: "Shorten a destination URL and start tracking visits.",
      href: "/app/links?create=1",
      featureFlag: "links",
    },
    {
      id: "invite-teammate",
      title: "Invite a teammate",
      description: "Collaborate across Owner, Admin, Member, and Viewer roles.",
      href: "/app/settings/members",
      featureFlag: "workspaces",
    },
    {
      id: "workspace-settings",
      title: "Review workspace settings",
      description: "Manage your workspace name, slug, and subscription limits.",
      href: "/app/settings/workspace",
      featureFlag: "workspaces",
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
      "Team workspaces",
    ],
  },
};

export function isFeatureEnabled(key) {
  return Boolean(siteConfig.features[key]);
}
