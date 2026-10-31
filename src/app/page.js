import { siteConfig } from "@/config/site";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BackToTop } from "@/components/layout/back-to-top";
import { Hero } from "@/components/sections/hero";
import { CapabilityMarquee } from "@/components/sections/capability-marquee";
import { FeatureTabs } from "@/components/sections/feature-tabs";
import { StatsRow } from "@/components/sections/stats-row";
import { FeatureCarousel } from "@/components/sections/feature-carousel";
import { PromiseBlock } from "@/components/sections/promise-block";
import { Pricing } from "@/components/sections/pricing";
import { TrustGrid } from "@/components/sections/trust-grid";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";

export const metadata = {
  title: `${siteConfig.brand.name} | ${siteConfig.brand.tagline}`,
  description: siteConfig.brand.description,
};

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
      <div className="relative z-10 overflow-x-hidden">
        <AnnouncementBar />
        <Navbar />
        <main id="main-content" className="flex-1">
          {/* Hero section */}
          <Hero />

          {/* Capability marquee */}
          <CapabilityMarquee />

          {/* Feature tabs */}
          <FeatureTabs />

          {/* Stats row */}
          <StatsRow />

          {/* Feature carousel */}
          <FeatureCarousel />

          {/* Promise block */}
          <PromiseBlock />

          {/* Pricing section */}
          <Pricing />

          {/* Trust grid */}
          <TrustGrid />

          {/* FAQ section */}
          <Faq />

          {/* Final call to action */}
          <FinalCta />
        </main>
        <Footer />
        <BackToTop />
      </div>
    </div>
  );
}
