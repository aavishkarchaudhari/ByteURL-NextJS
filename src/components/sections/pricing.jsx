import Link from "next/link";
import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Section, SectionHeader } from "@/components/layout/section";
import { Reveal } from "@/components/layout/reveal";
import { cn } from "@/lib/cn";

export function Pricing() {
  const plans = siteConfig.plans?.list || [];
  const gridClass =
    plans.length === 1
      ? "mx-auto grid max-w-lg grid-cols-1 gap-6 items-stretch"
      : plans.length === 2
        ? "mx-auto grid max-w-4xl grid-cols-1 gap-6 items-stretch md:grid-cols-2"
        : "mx-auto grid max-w-6xl grid-cols-1 gap-6 items-stretch lg:grid-cols-3";

  return (
    <Section id="pricing" className="py-16 sm:py-24">
      <Reveal>
        <SectionHeader
          eyebrow="Pricing"
          title="Everything you need to launch, free."
        />

        <p className="mx-auto -mt-6 mb-12 max-w-xl text-center font-sans text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
          Start shortening links, setting expirations, and viewing click analytics with zero setup fees.
        </p>

        <div className={gridClass}>
          {plans.map((plan) => {
            const isFeatured = Boolean(plan.featured);
            const priceDisplay = plan.price || "$0";

            return (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col justify-between rounded-[20px] p-7 sm:p-8 transition-transform duration-200",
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
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-sans text-xs font-semibold uppercase tracking-[0.07em]",
                        isFeatured ? "text-[#E6DED5]" : "text-[var(--amber-text)]"
                      )}
                    >
                      {plan.name}
                    </span>
                    <span className="rounded-full bg-[var(--sand)] px-2.5 py-0.5 font-sans text-xs font-semibold tracking-wide text-[var(--foreground)]">
                      Available now
                    </span>
                  </div>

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

                  <div
                    className={cn(
                      "mt-6 space-y-2 border-y py-4 text-xs sm:text-sm font-medium",
                      isFeatured
                        ? "border-white/20 text-[#E6DED5]"
                        : "border-[var(--sand-2)] text-[var(--text-secondary)]"
                    )}
                  >
                    <p>{plan.activeLinks?.toLocaleString()} managed links</p>
                    <p>{plan.analyticsHistoryLabel} click analytics retention</p>
                  </div>

                  {Array.isArray(plan.features) && plan.features.length > 0 && (
                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feat) => (
                        <li
                          key={feat.label}
                          className="flex items-center gap-2.5 text-xs sm:text-sm"
                        >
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
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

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
