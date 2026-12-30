import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Section, SectionHeader } from "@/components/layout/section";
import { Reveal } from "@/components/layout/reveal";
import { cn } from "@/lib/cn";

export function Pricing() {
  const plans = siteConfig.plans?.list || [];
  const isSinglePlan = plans.length === 1;
  const gridClass = isSinglePlan
    ? "mx-auto grid max-w-4xl grid-cols-1 gap-6 items-stretch lg:grid-cols-12"
    : plans.length === 2
      ? "mx-auto grid max-w-4xl grid-cols-1 gap-6 items-stretch md:grid-cols-2"
      : "mx-auto grid max-w-6xl grid-cols-1 gap-6 items-stretch lg:grid-cols-3";

  return (
    <Section id="pricing" className="py-16 sm:py-24">
      <Reveal>
        <SectionHeader
          eyebrow="Pricing"
          title="Everything you need,"
          accent="free."
        />

        <p className="mx-auto -mt-6 mb-12 max-w-xl text-center font-sans text-sm font-medium text-[#2b2d26]">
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
                  "relative flex flex-col justify-between rounded-[24px] p-7 sm:p-9 transition-transform duration-200",
                  isSinglePlan && "lg:col-span-7",
                  isFeatured
                    ? "text-[#F5EFE6] shadow-[var(--shadow-pro)]"
                    : "bg-[var(--sand)] text-foreground border border-[var(--border-soft)] shadow-[var(--shadow-card)]"
                )}
                style={
                  isFeatured
                    ? {
                        background:
                          "linear-gradient(155deg, rgba(23, 24, 21, 0.92) 0%, rgba(46, 52, 26, 0.92) 100%)",
                        backdropFilter: "blur(18px)",
                        WebkitBackdropFilter: "blur(18px)",
                        border: "1px solid rgba(163, 230, 53, 0.25)",
                      }
                    : undefined
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-sans text-xs font-semibold uppercase tracking-[0.07em]",
                        isFeatured ? "text-[#a3e635]" : "text-[var(--amber-text)]"
                      )}
                    >
                      {plan.name}
                    </span>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-sans text-xs font-semibold tracking-wide text-[#f5efe6] border border-white/15">
                      Available now
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline gap-3">
                    <div
                      className={cn(
                        "font-display text-5xl sm:text-6xl font-light tracking-[-0.03em] tabular-nums",
                        isFeatured ? "text-[#F5EFE6]" : "text-foreground"
                      )}
                    >
                      {priceDisplay}
                    </div>
                    {plan.cadence && (
                      <span
                        className={cn(
                          "font-sans text-xs sm:text-sm",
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
                      "mt-6 grid grid-cols-2 gap-4 border-y py-4 text-xs sm:text-sm font-medium",
                      isFeatured
                        ? "border-white/20 text-[#E6DED5]"
                        : "border-[var(--sand-2)] text-[var(--text-secondary)]"
                    )}
                  >
                    <div>
                      <p className={cn("font-display text-2xl font-light tabular-nums", isFeatured ? "text-[#F5EFE6]" : "text-foreground")}>
                        {plan.activeLinks?.toLocaleString()}
                      </p>
                      <p className="text-xs opacity-85">managed links</p>
                    </div>
                    <div>
                      <p className={cn("font-display text-2xl font-light tabular-nums", isFeatured ? "text-[#F5EFE6]" : "text-foreground")}>
                        {plan.analyticsHistoryLabel}
                      </p>
                      <p className="text-xs opacity-85">analytics history</p>
                    </div>
                  </div>

                  {Array.isArray(plan.features) && plan.features.length > 0 && (
                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feat) => (
                        <li
                          key={feat.label}
                          className="flex items-start gap-2.5 text-xs sm:text-sm"
                        >
                          <Check
                            size={16}
                            strokeWidth={1.75}
                            className={cn(
                              "mt-0.5 shrink-0",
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

                <div className="mt-8 pt-2">
                  <Link
                    href={plan.cta?.href || siteConfig.routes.signup}
                    className={cn(
                      "group flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-sans text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2",
                      isFeatured
                        ? "bg-[#f5efe6] text-[#171815] hover:bg-white focus:ring-[#a3e635] focus:ring-offset-[#171815]"
                        : "bg-[#171815] text-[#f5efe6] hover:bg-[#2a2d24] shadow-[var(--shadow-btn)] focus:ring-[#8cc600]"
                    )}
                  >
                    <span>{plan.cta?.label || "Get started"}</span>
                    <ArrowRight
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.75}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              </div>
            );
          })}

          {isSinglePlan && (
            <div className="lg:col-span-5 flex flex-col justify-between rounded-[24px] border border-white/85 bg-[#fcfaf6]/72 backdrop-blur-xl p-7 sm:p-8 shadow-[0_20px_50px_-20px_rgba(23,24,21,0.16)]">
              <div className="space-y-5">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-[#e7eece] text-[#4a6900]">
                  <ShieldCheck aria-hidden="true" size={22} strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#171815] tracking-[-0.025em]">
                    No surprise paywalls.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3b3d35]">
                    Every account ships with the full core link platform today, including cached redirects, lifecycle controls, and privacy-first analytics.
                  </p>
                </div>

                <dl className="divide-y divide-[#171815]/10 border-y border-[#171815]/10 text-sm">
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">Short code format</dt>
                    <dd className="font-mono text-xs font-medium text-foreground">6-char Base62</dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">Raw IPs stored</dt>
                    <dd className="font-mono text-xs font-medium text-foreground">0</dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">Error standard</dt>
                    <dd className="font-mono text-xs font-medium text-foreground">RFC 9457</dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[var(--text-secondary)]">Credit card</dt>
                    <dd className="font-medium text-foreground">Not required</dd>
                  </div>
                </dl>
              </div>

              <p className="mt-6 text-xs text-[var(--text-secondary)]">
                Need to sign in to an existing account?{" "}
                <Link
                  href={siteConfig.routes.login}
                  className="font-medium text-[var(--olive)] hover:underline"
                >
                  Log in here
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </Reveal>
    </Section>
  );
}
