import { siteConfig } from "@/config/site";
import { Section, SectionHeader } from "@/components/layout/section";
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
        <SectionHeader eyebrow={cta.eyebrow} title={cta.title} />

        <p className="mx-auto -mt-6 mb-10 max-w-xl text-center font-sans text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
          {cta.description}
        </p>

        <div className="mx-auto max-w-2xl">
          <ShortenBar idPrefix="final-cta-shorten" enableShortcut={false} />
        </div>
      </Reveal>
    </Section>
  );
}

