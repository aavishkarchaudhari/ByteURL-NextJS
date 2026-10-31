import { siteConfig } from "@/config/site";
import { CheckCircle2, Server, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/layout/reveal";

export function PromiseBlock() {
  const isLinkSafetyShipped = Boolean(siteConfig.features?.linkSafety);

  const commitments = [
    {
      icon: Server,
      title: "Redirects stay out of the way",
      description:
        "Short link redirects are served by the backend, separate from the dashboard. Click tracking runs separately so the redirect path stays lean.",
    },
    {
      icon: ShieldCheck,
      title: "Link safety verification",
      description: isLinkSafetyShipped
        ? "Destinations are checked against known harmful domain lists before a visitor is handed off."
        : "Automated destination checks against harmful domain lists are in development.",
      badge: isLinkSafetyShipped ? null : "Soon",
    },
    {
      icon: CheckCircle2,
      title: "Transparent error states",
      description:
        "Expired links, click limits, and routing rules show clear, human-readable explanations rather than silent failures.",
    },
  ];

  return (
    <section
      id="promise"
      aria-label="ByteURL design intent"
      className="py-20 sm:py-28 bg-background"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Reveal>
          {/* Eyebrow */}
        <span className="inline-block rounded-lg bg-[var(--amber-tint)] px-3 py-1.5 font-sans text-xs font-semibold tracking-[0.07em] uppercase text-[var(--amber-text)] border border-[var(--amber)]/20 mb-4">
          Design intent
        </span>

        {/* Heading */}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[52px] font-light leading-[1.2] text-foreground tracking-tight max-w-3xl mx-auto">
          Redirects stay out of the way.
        </h2>

        {/* Body */}
        <p className="text-base sm:text-lg text-[#5E5E5E] max-w-2xl mx-auto mt-5 leading-relaxed">
          Short link redirects are handled by the backend, separate from the
          dashboard, so every click reaches its destination without detours.
        </p>

        {/* Commitments row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 text-left">
          {commitments.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-[16px] bg-card/60 border border-[var(--border-soft)] flex flex-col shadow-2xs hover:shadow-card hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--sand)] flex items-center justify-center text-[var(--olive)]">
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  {item.badge ? (
                    <span className="text-xs uppercase font-medium tracking-wider px-2 py-0.5 rounded-full bg-[var(--sand)] text-[#5E5E5E] border border-[var(--border-soft)]">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <h3 className="font-sans font-medium text-base text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5E5E5E] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
        </Reveal>
      </div>
    </section>
  );
}
