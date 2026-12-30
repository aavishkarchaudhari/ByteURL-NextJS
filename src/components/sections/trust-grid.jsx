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

const TECH_TAGS = {
  "backend-redirects": "Caffeine L1 + Redis L2",
  "error-reference": "RFC 9457 Problem Details",
  "privacy-ip": "No raw IP persistence",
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
          title="Built with privacy and"
          accent="safety first."
        />

        {/* Group note when every visible item is unshipped */}
        {allSoon && (
          <p className="mx-auto -mt-6 mb-12 max-w-xl text-center font-sans text-xs sm:text-sm text-[var(--text-secondary)]">
            These features are being built and will roll out in phases.
          </p>
        )}

        {/* Grid of trust cards */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || ShieldCheck;
            const isSoon = item.status === "soon";
            const techTag = TECH_TAGS[item.id];

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[22px] border border-white/85 bg-[#fcfaf6]/70 backdrop-blur-xl p-7 sm:p-8 shadow-[0_18px_45px_-18px_rgba(23,24,21,0.16)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-[#e7eece] text-[#4a6900]">
                      <Icon size={22} strokeWidth={1.6} />
                    </div>
                    {isSoon && (
                      <span className="rounded-full border border-[#171815]/10 bg-white/80 px-2.5 py-0.5 font-sans text-xs font-semibold uppercase tracking-wider text-[#3f4238]">
                        Soon
                      </span>
                    )}
                  </div>

                  <h3 className="mt-6 font-heading text-xl font-semibold text-[#171815] sm:text-[22px] tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm sm:text-[15px] font-normal leading-relaxed text-[#3b3d35]">
                    {item.text}
                  </p>
                </div>

                {techTag && (
                  <div className="mt-6 pt-4 border-t border-[#171815]/8">
                    <span className="inline-flex items-center rounded-full bg-white/75 border border-[#171815]/8 px-3 py-1 font-mono text-xs text-[#3f4238]">
                      {techTag}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Reveal>
    </Section>
  );
}

