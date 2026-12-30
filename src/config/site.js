import { reservedAliases } from "./reservedAliases.js";

const apiMode = process.env.NEXT_PUBLIC_API_MODE || "live";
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
      "ByteURL turns long URLs into fast short links with expiration controls and privacy-first click analytics.",
    eyebrow: "Fast · Secure · Reliable",
    year: 2026,
    creator: {
      name: "Aavishkar Chaudhari",
      url: "https://github.com/aavishkarchaudhari",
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
    status: "live",
    list: [
      {
        id: "free",
        name: "Free",
        featured: true,
        price: "$0",
        cadence: "Included for every account",
        cta: { label: "Get started free", href: "/signup" },
        activeLinks: 100,
        analyticsHistoryLabel: "365 days",
        features: [
          { label: "Up to 100 managed links", featureFlag: "links" },
          { label: "Automatic 6-character Base62 short codes", featureFlag: "links" },
          { label: "365-day click totals, history & recent visits", featureFlag: "analytics" },
          { label: "Optional link expiration timestamps", featureFlag: "linkExpiry" },
          { label: "Enable, disable & soft-delete controls", featureFlag: "links" },
        ],
      },
    ],
  },
  features: {
    analytics: true,
    smartRouting: false,
    linkSafety: false,
    customAliases: false,
    qrCodes: false,
    passwordLinks: false,
    linkExpiry: true,
    utmBuilder: false,
    bulkCsv: false,
    customDomains: false,
    auditLog: false,
    workspaces: false,
    linkControls: false,
    oneTimeLinks: false,
    tags: false,
    campaigns: false,
    links: true,
    razorpay: false,
    measuredLatency: undefined,
    auth: {
      login: true,
      signup: true,
      forgotPassword: false,
      resetPassword: false,
    },
  },
  linkRules: {
    destinationMaxLength: 2_048,
    aliasMinLength: 3,
    aliasMaxLength: 32,
    titleMaxLength: 120,
    maxPerUser: 100,
    reservedAliases,
  },
  statsRow: [
    {
      id: "free-links",
      label: "Short links per account",
      getValue: (cfg) => cfg.linkRules?.maxPerUser ?? 100,
    },
    {
      id: "analytics-retention",
      label: "Days of click analytics retention",
      getValue: () => 365,
    },
    {
      id: "raw-ips",
      label: "Raw IP addresses stored",
      getValue: () => 0,
    },
  ],
  capabilityChips: [
    { label: "Click analytics", icon: "BarChart2", featureFlag: "analytics" },
    { label: "Link expiry", icon: "Clock", featureFlag: "linkExpiry" },
    { label: "Fast cached redirects", icon: "Zap", featureFlag: "links" },
    { label: "RFC 9457 error references", icon: "ShieldCheck", featureFlag: "links" },
    { label: "Password reset", icon: "Lock", featureFlag: "links" },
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
    { value: "56.8B+", label: "Unique short codes (6-char Base62)" },
    { value: "0", label: "Raw IP addresses stored" },
    { value: "4", label: "Smart routing rule types" },
  ],
  trustItems: [
    {
      id: "backend-redirects",
      icon: "Server",
      title: "Backend-authoritative redirects",
      text: "Short links resolve on your ByteURL domain while the Spring Boot backend owns validation, Redis caching, and analytics.",
      status: "live",
    },
    {
      id: "error-reference",
      icon: "AlertCircle",
      title: "Reference IDs for support",
      text: "Every error returns RFC 9457 Problem Details with a correlation ID you can quote cleanly without leaking data.",
      status: "live",
    },
    {
      id: "privacy-ip",
      icon: "Lock",
      title: "Visitor privacy protection",
      text: "Zero raw visitor IP addresses are written to the click analytics store.",
      status: "live",
    },
  ],
  roles: ["Owner"],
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
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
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
          href: "https://github.com/aavishkarchaudhari",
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
      href: "https://github.com/aavishkarchaudhari",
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
      question: "How many short links can I create?",
      answer:
        "Every ByteURL account can create and manage up to 100 links (with unlimited clicks tracked during the 365-day retention window).",
    },
    {
      id: "link-expiry",
      question: "Can I set links to expire or disable them?",
      answer:
        "Yes. You can set an optional expiration timestamp when creating or editing any link, or disable and re-enable a link at any time.",
    },
    {
      id: "analytics-history",
      question: "How does click analytics work?",
      answer:
        "ByteURL records privacy-first click events asynchronously without slowing down redirects or storing raw visitor IP addresses. Totals, daily UTC counts, and recent referrers/user-agents are retained for 365 days.",
    },
    {
      id: "short-codes",
      question: "How are short codes generated?",
      answer:
        "ByteURL automatically assigns an immutable 6-character Base62 code for every link so URLs stay compact and collision-free.",
    },
  ],
  faqItems: [
    {
      question: "How many short links can I create?",
      answer:
        "Every ByteURL account can create and manage up to 100 links (with unlimited clicks tracked during the 365-day retention window).",
    },
    {
      question: "Can I set links to expire or disable them?",
      answer:
        "Yes. You can set an optional expiration timestamp when creating or editing any link, or disable and re-enable a link at any time.",
    },
    {
      question: "How does click analytics work?",
      answer:
        "ByteURL records privacy-first click events asynchronously without slowing down redirects or storing raw visitor IP addresses. Totals, daily UTC counts, and recent referrers/user-agents are retained for 365 days.",
    },
    {
      question: "How are short codes generated?",
      answer:
        "ByteURL automatically assigns an immutable 6-character Base62 code for every link so URLs stay compact and collision-free.",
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
      title: "Create your first short link",
      description: "Shorten any HTTP or HTTPS URL with optional expiration.",
      href: "/app/links?create=1",
    },
    {
      id: "manage-links",
      title: "Inspect click analytics",
      description: "Open any link to view totals, 30-day history, and recent visits.",
      href: "/app/links",
    },
    {
      id: "account-settings",
      title: "Review account & security",
      description: "Check your account details or sign out across devices.",
      href: "/app/settings/profile",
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
