import {
  Server,
  ShieldCheck,
  Users,
  AlertCircle,
  Lock,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Section, SectionHeader } from "@/components/layout/section";
import { Reveal } from "@/components/layout/reveal";

const ICON_MAP = {
  Server,
  ShieldCheck,
  Users,
  AlertCircle,
  Lock,
};

export function TrustGrid() {
  const allItems = siteConfig.trustItems || [];
  // Exclude hidden items completely from the DOM
  const visibleItems = allItems.filter((item) => item.status !== "hidden");

  // Determine if all visible items are "soon"
  const allSoon =
    visibleItems.length > 0 &&
    visibleItems.every((item) => item.status === "soon");

  return (
    <Section id="trust" className="py-16 sm:py-24">
      <Reveal>
        <SectionHeader
          eyebrow="Trust & Architecture"
          title="Built with privacy and safety first."
        />

        {/* Group note when every visible item is unshipped */}
        {allSoon && (
          <p className="mx-auto -mt-6 mb-12 max-w-xl text-center font-sans text-xs sm:text-sm text-[var(--text-secondary)]">
            These features are being built and will roll out in phases.
          </p>
        )}

        {/* Grid of trust cards */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || ShieldCheck;
            const isSoon = item.status === "soon";

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[20px] border border-[var(--border-soft)] bg-card/60 p-7 sm:p-8 shadow-[var(--shadow-card)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    {/* 76px radius, 56px square icon pill */}
                    <div className="flex size-14 items-center justify-center rounded-[76px] bg-[var(--amber-tint)] text-[var(--olive)]">
                      <Icon size={24} strokeWidth={1.5} />
                    </div>
                    {isSoon && (
                      <span className="rounded-full border border-border/60 bg-secondary/80 px-2.5 py-0.5 font-sans text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Soon
                      </span>
                    )}
                  </div>

                  <h3 className="mt-6 font-heading text-xl font-semibold text-foreground sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm sm:text-base font-normal leading-relaxed text-[var(--text-secondary)]">
                    {item.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>
    </Section>
  );
}

