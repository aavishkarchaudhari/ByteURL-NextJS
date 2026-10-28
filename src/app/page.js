import { siteConfig } from "@/config/site";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BackToTop } from "@/components/layout/back-to-top";
import { Section, SectionHeader } from "@/components/layout/section";

export default function HomePage() {
  return (
    <div className="relative min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/bg_image.png')",
          backgroundSize: "100% 100%",
        }}
      />
      <div className="relative z-10">
        <AnnouncementBar />
        <Navbar />
        <main id="main-content" className="flex-1">
          {/* Hero placeholder */}
          <Section id="hero" className="pt-[180px] lg:pt-[180px]">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="font-display text-foreground text-[56px] leading-[1em] font-light tracking-[-0.05em] md:text-[76px] lg:text-[88px]">
                {siteConfig.brand.tagline}
              </h1>
              <p className="mx-auto mt-6 max-w-xl font-sans text-lg leading-[1.8] text-[var(--text-secondary)]">
                {siteConfig.brand.description}
              </p>
            </div>
          </Section>

          {/* Placeholder sections with anchors for navbar testing */}
          <Section id="features">
            <SectionHeader eyebrow="Platform" title="One link. Every insight." />
            <div className="border-border bg-secondary/30 rounded-[var(--radius-xl)] border p-16 text-center text-[var(--text-secondary)]">
              Feature tabs will be built in L3.
            </div>
          </Section>

          <Section id="pricing">
            <SectionHeader
              eyebrow="Pricing"
              title="Simple plans that scale with you."
            />
            <div className="border-border bg-secondary/30 rounded-[var(--radius-xl)] border p-16 text-center text-[var(--text-secondary)]">
              Pricing cards will be built in L4.
            </div>
          </Section>

          <Section id="faq">
            <SectionHeader eyebrow="FAQ" title="Common questions." />
            <div className="border-border bg-secondary/30 rounded-[var(--radius-xl)] border p-16 text-center text-[var(--text-secondary)]">
              FAQ accordion will be built in L4.
            </div>
          </Section>
        </main>
        <Footer />
        <BackToTop />
      </div>
    </div>
  );
}
