import { siteConfig } from "@/config/site";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/layout/reveal";
import { ShortenBar } from "./shorten-bar";

export function FinalCta() {
  const cta = siteConfig.finalCta || {
    eyebrow: "Get Started",
    title: "Create your first short link.",
    description: "Paste a long destination URL and share your link in seconds.",
  };

  return (
    <Section id="cta" className="py-16 sm:py-24">
      <Reveal>
        <div
          className="relative overflow-hidden rounded-[28px] border border-[#a3e635]/25 px-6 py-14 sm:px-12 sm:py-20 text-center text-[#f5efe6] shadow-[0_30px_70px_-24px_rgba(23,24,21,0.45)]"
          style={{
            background:
              "linear-gradient(150deg, rgba(23, 24, 21, 0.90) 0%, rgba(44, 52, 22, 0.90) 100%)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        >
          {/* Soft lime ambient glow matching the hero artwork */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
            style={{ background: "#8cc600" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full opacity-18 blur-3xl"
            style={{ background: "#f5efe6" }}
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#a3e635]/35 bg-[#a3e635]/12 px-4 py-1.5 font-sans text-xs font-medium text-[#e9f7c4]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#a3e635]" />
              {cta.eyebrow}
            </span>

            <h2
              className="mt-5 font-display text-4xl font-medium leading-[1.06] tracking-[-0.035em] text-[#f5efe6] sm:text-5xl md:text-[58px]"
              style={{ textWrap: "balance" }}
            >
              Create your first{" "}
              <em className="italic font-normal text-[#a3e635]">short link.</em>
            </h2>

            <p className="mx-auto mt-4 max-w-xl font-sans text-base leading-relaxed text-[#e6ded5]">
              {cta.description}
            </p>

            <div className="mt-9">
              <ShortenBar
                idPrefix="final-cta-shorten"
                enableShortcut={false}
                variant="on-dark"
              />
            </div>

            <p className="mt-3 font-sans text-xs text-[#e6ded5]/85">
              Free account · Up to 100 managed links · 365-day analytics retention
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

