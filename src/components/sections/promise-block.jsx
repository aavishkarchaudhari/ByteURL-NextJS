import { siteConfig } from "@/config/site";
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react";

export function PromiseBlock() {
  const isLinkSafetyShipped = Boolean(siteConfig.features?.linkSafety);

  const commitments = [
    {
      icon: Zap,
      title: "Backend-first redirects",
      description:
        "Redirects are handled directly by the backend cache. Click logging runs asynchronously in the background so visitors never wait on tracking scripts.",
    },
    {
      icon: ShieldCheck,
      title: "Link safety verification",
      description: isLinkSafetyShipped
        ? "Destinations are verified against malicious domain databases before visitor handoff."
        : "Automated malicious link screening and destination checks are actively in development.",
      badge: isLinkSafetyShipped ? null : "Soon",
    },
    {
      icon: CheckCircle2,
      title: "Transparent error states",
      description:
        "Expired links, click limits, and routing rules provide clear, human-readable explanations rather than silent failures or mysterious blank pages.",
    },
  ];

  return (
    <section
      id="promise"
      aria-label="ByteURL product promise"
      className="py-20 sm:py-28 bg-background relative overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Large decorative quote mark */}
        <div
          aria-hidden="true"
          className="font-display text-7xl sm:text-8xl text-[var(--olive)] leading-none select-none -mb-4 opacity-80"
        >
          &ldquo;
        </div>

        {/* Quote */}
        <blockquote className="font-display text-3xl sm:text-4xl lg:text-[52px] font-light leading-[1.2] text-foreground tracking-tight max-w-4xl mx-auto">
          A short link should never make anyone wait.
        </blockquote>

        {/* Lead body */}
        <p className="text-base sm:text-lg text-[#5E5E5E] max-w-2xl mx-auto mt-6 leading-relaxed">
          ByteURL answers redirects from cache first and records clicks in the
          background, so analytics never slow a visitor down.
        </p>

        {/* Commitments row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 text-left">
          {commitments.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-[16px] bg-card/60 border border-[var(--border-soft)] flex flex-col justify-between"
              >
                <div>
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
              </div>
            );
          })}
        </div>

        {/* Attribution row */}
        <div className="mt-14 inline-flex items-center gap-4 text-left">
          <div
            aria-hidden="true"
            className="w-[52px] h-[52px] rounded-full bg-[var(--olive)] text-[#F5EFE6] flex items-center justify-center font-display text-xl font-medium shadow-sm flex-shrink-0"
          >
            B
          </div>
          <div>
            <div className="font-sans text-base font-medium text-foreground">
              The ByteURL promise
            </div>
            <div className="text-sm text-[#5E5E5E]">
              Core reliability and privacy commitments
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

