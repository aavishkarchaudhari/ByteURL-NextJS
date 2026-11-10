import Link from "next/link";
import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Section, SectionHeader } from "@/components/layout/section";
import { Reveal } from "@/components/layout/reveal";
import { cn } from "@/lib/cn";

export function Pricing() {
  const plans = siteConfig.plans?.list || [];

  return (
    <Section id="pricing" className="py-16 sm:py-24">
      <Reveal>
        <SectionHeader
          eyebrow="Pricing"
          title="Simple plans that scale with you."
        />

        {/* Visible disclaimer line */}
        <p className="mx-auto -mt-6 mb-12 max-w-xl text-center font-sans text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
          Proposed pricing and limits, subject to change.
        </p>

        {/* Pricing cards grid: equal height on desktop, featured first on mobile */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 items-stretch lg:grid-cols-3">
        {plans.map((plan) => {
          const isFeatured = Boolean(plan.featured);
          const orderClass = isFeatured
            ? "order-1 lg:order-2"
            : plan.id === "free"
            ? "order-2 lg:order-1"
            : "order-3 lg:order-3";

          const priceDisplay = plan.price
            ? `Proposed ${plan.price}`
            : "Pricing announced at launch";

          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between rounded-[20px] p-7 sm:p-8 transition-transform duration-200",
                orderClass,
                isFeatured
                  ? "text-[#F5EFE6] shadow-[var(--shadow-pro)]"
                  : "bg-[var(--sand)] text-foreground border border-[var(--border-soft)] shadow-[var(--shadow-card)]"
              )}
              style={
                isFeatured
                  ? {
                      background:
                        "linear-gradient(159deg, #3F4224 0%, #5A5E33 100%)",
                    }
                  : undefined
              }
            >
              <div>
                {/* Header row with tier and popular badge */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "font-sans text-xs font-semibold uppercase tracking-[0.07em]",
                      isFeatured ? "text-[#E6DED5]" : "text-[var(--amber-text)]"
                    )}
                  >
                    {plan.name}
                  </span>
                  {isFeatured && (
                    <span className="rounded-full bg-[var(--sand)] px-2.5 py-0.5 font-sans text-xs font-semibold tracking-wide text-[var(--foreground)]">
                      Most popular
                    </span>
                  )}
                </div>

                {/* Price block */}
                <div className="mt-4 flex flex-col gap-1">
                  <div
                    className={cn(
                      "font-display text-4xl sm:text-5xl font-light tracking-[-0.03em]",
                      isFeatured ? "text-[#F5EFE6]" : "text-foreground"
                    )}
                  >
                    {priceDisplay}
                  </div>
                  {plan.cadence && (
                    <span
                      className={cn(
                        "font-sans text-xs",
                        isFeatured
                          ? "text-[#E6DED5]"
                          : "text-[var(--text-secondary)]"
                      )}
                    >
                      {plan.cadence}
                    </span>
                  )}
                </div>

                {/* Plan limits block */}
                <div
                  className={cn(
                    "mt-6 space-y-2 border-y py-4 text-xs sm:text-sm font-medium",
                    isFeatured
                      ? "border-white/20 text-[#E6DED5]"
                      : "border-[var(--sand-2)] text-[var(--text-secondary)]"
                  )}
                >
                  <p>
                    {plan.activeLinks?.toLocaleString()} active links
                  </p>
                  <p>
                    {plan.trackedClicksPerMonth?.toLocaleString()} tracked clicks/month
                  </p>
                  <p>
                    {plan.analyticsHistoryLabel} analytics history
                  </p>
                  <p>
                    {plan.teamMembers === 1
                      ? "1 team member"
                      : `${plan.teamMembers} team members`}
                  </p>
                </div>

                {/* Features checklist tied to config flags */}
                {Array.isArray(plan.features) && plan.features.length > 0 && (
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => {
                      const isShipped = Boolean(
                        feat.featureFlag &&
                          siteConfig.features?.[feat.featureFlag]
                      );
                      return (
                        <li
                          key={feat.label}
                          className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-2.5">
                            <Check
                              size={16}
                              strokeWidth={1.5}
                              className={cn(
                                "shrink-0",
                                isFeatured
                                  ? "text-[#E6DED5]"
                                  : "text-[var(--olive)]"
                              )}
                            />
                            <span
                              className={
                                isFeatured
                                  ? "text-[#F5EFE6]"
                                  : "text-foreground"
                              }
                            >
                              {feat.label}
                            </span>
                          </div>
                          {!isShipped && (
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-wider",
                                isFeatured
                                  ? "border border-white/30 bg-black/20 text-[#E6DED5]"
                                  : "border border-border/60 bg-secondary/80 text-[var(--text-secondary)]"
                              )}
                            >
                              Soon
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Call to action */}
              <div className="mt-8 pt-4">
                <Link
                  href={plan.cta?.href || siteConfig.routes.signup}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-center rounded-xl font-sans text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2",
                    isFeatured
                      ? "bg-[var(--sand)] text-foreground hover:bg-[var(--sand-2)] focus:ring-[#F5EFE6] focus:ring-offset-[#3F4224]"
                      : "bg-primary text-primary-foreground hover:opacity-90 shadow-[var(--shadow-btn)] focus:ring-[var(--olive)] focus:ring-offset-[var(--sand)]"
                  )}
                >
                  {plan.cta?.label || "Get started"}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      </Reveal>
    </Section>
  );
}
