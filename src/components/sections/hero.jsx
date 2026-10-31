"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { siteConfig } from "@/config/site";
import { Section } from "@/components/layout/section";
import { ShortenBar } from "./shorten-bar";
import { DashboardMockup } from "@/components/mockups/dashboard-mockup";

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Section id="hero" className="pt-28 md:pt-36 lg:pt-40 pb-12 overflow-hidden">
      <div className="mx-auto max-w-4xl text-center">
        {/* Eyebrow badge */}
        <div className="mb-6 flex justify-center">
          <span className="inline-flex items-center rounded-lg bg-[var(--amber-tint)] px-3 py-1.5 font-sans text-xs font-semibold tracking-[0.07em] uppercase text-[var(--amber-text)] border border-[var(--amber)]/20">
            {siteConfig.brand.eyebrow}
          </span>
        </div>

        {/* The single H1 on the page: breaks as "Short links." / "Sharper insight." at desktop */}
        <h1 className="font-display text-foreground text-5xl leading-[1.05] font-light tracking-[-0.05em] sm:text-6xl md:text-7xl lg:text-8xl" style={{ textWrap: "balance" }}>
          {shouldReduceMotion ? (
            <>
              <span className="block">Short links.</span>
              <span className="block">Sharper insight.</span>
            </>
          ) : (
            <>
              <motion.span
                className="block"
                initial={{ opacity: 0.001, y: 10, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, delay: 0, ease: [0.16, 1, 0.3, 1] }}
              >
                Short links.
              </motion.span>
              <motion.span
                className="block"
                initial={{ opacity: 0.001, y: 10, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              >
                Sharper insight.
              </motion.span>
            </>
          )}
        </h1>

        {/* Subline: only describes shipped or clearly upcoming features */}
        <p className="mx-auto mt-6 max-w-2xl font-sans text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg md:text-xl">
          {siteConfig.brand.description}
        </p>

        {/* Shorten bar */}
        <div className="mt-8 sm:mt-10">
          <ShortenBar idPrefix="hero-shorten" enableShortcut={true} />
        </div>

        {/* Secondary action row */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={siteConfig.routes.signup}
            className="rounded-full bg-primary px-6 min-h-11 inline-flex items-center justify-center font-medium text-sm text-primary-foreground shadow-[var(--shadow-btn)] hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Get started free
          </Link>
          <a
            href="#features"
            className="rounded-full border border-border bg-card/70 px-6 min-h-11 inline-flex items-center justify-center font-medium text-sm text-foreground hover:bg-secondary/60 transition-colors"
          >
            See how it works
          </a>
        </div>
      </div>

      {/* Decorative dashboard mockup */}
      <div className="mt-12 sm:mt-16">
        <DashboardMockup />
      </div>
    </Section>
  );
}
