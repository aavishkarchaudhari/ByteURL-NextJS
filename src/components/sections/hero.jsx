"use client";

import { Lock, ShieldCheck, TrendingUp } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { siteConfig } from "@/config/site";
import { ShortenBar } from "./shorten-bar";

const HERO_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Link Expiry",
    subtitle: "Set custom expiry dates",
  },
  {
    icon: TrendingUp,
    title: "Detailed Analytics",
    subtitle: "Track clicks and more",
  },
  {
    icon: Lock,
    title: "Privacy First",
    subtitle: "Your links, your control",
  },
];

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip"
    >
      {/* Floating translucent glass analytics card poised above the right pedestal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[2%] xl:right-[4%] 2xl:right-[6%] bottom-[21%] xl:bottom-[23%] z-10 hidden lg:block select-none"
        style={{ perspective: "950px" }}
      >
        <motion.div
          initial={
            shouldReduceMotion
              ? { opacity: 1, rotateY: -16, rotateX: 5 }
              : { opacity: 0, y: 18, rotateY: -18, rotateX: 6 }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1, rotateY: -16, rotateX: 5 }
              : { opacity: 1, y: [0, -7, 0], rotateY: -16, rotateX: 5 }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  opacity: { duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 6.5, repeat: Infinity, ease: "easeInOut" },
                }
          }
          className="relative w-[240px] xl:w-[276px] rounded-[22px] border border-white/85 p-4 xl:p-5"
          style={{
            background:
              "linear-gradient(145deg, rgba(255, 255, 255, 0.56) 0%, rgba(245, 241, 232, 0.34) 100%)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            boxShadow:
              "0 28px 56px -18px rgba(45, 52, 20, 0.22), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(163, 230, 53, 0.45)",
          }}
        >
          {/* Subtle lime-glow specular rim on bottom edge */}
          <div
            className="pointer-events-none absolute inset-x-4 -bottom-px h-[2px] rounded-full opacity-85"
            style={{
              background:
                "linear-gradient(90deg, rgba(163,230,53,0) 0%, rgba(163,230,53,0.95) 50%, rgba(163,230,53,0) 100%)",
            }}
          />

          <div className="flex items-start justify-between">
            <div className="flex items-end gap-[3px] h-5">
              <span className="w-[4px] h-2 rounded-sm bg-[#8cc600]" />
              <span className="w-[4px] h-3.5 rounded-sm bg-[#8cc600]" />
              <span className="w-[4px] h-5 rounded-sm bg-[#7db500]" />
            </div>
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#5a7d00] tabular-nums">
              ↑ 12.5%
            </span>
          </div>

          <div className="mt-2.5 flex items-end justify-between gap-2">
            <div>
              <p className="font-heading text-2xl xl:text-[28px] font-bold leading-none tracking-tight text-[#171815] tabular-nums">
                24.8K
              </p>
              <p className="mt-1 text-xs font-medium text-[#3f4238]">
                Total Clicks
              </p>
            </div>
            <svg viewBox="0 0 120 44" className="w-[100px] xl:w-[116px] h-10 shrink-0" fill="none">
              <path
                d="M 4 36 C 18 28, 28 32, 42 26 C 56 20, 62 24, 78 16 C 94 8, 104 14, 116 6"
                stroke="#8CC600"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Minimal stylized dot-map with glowing lime nodes */}
          <div className="mt-3 pt-2 border-t border-white/50">
            <svg viewBox="0 0 220 74" className="w-full h-[58px] xl:h-[66px]" fill="none">
              {/* Soft continent silhouettes */}
              <g fill="#7A7567" fillOpacity="0.24">
                <path d="M18 18c8-5 24-6 33-1 5 3 4 10-1 14-6 4-10 8-13 15-3 6-7 3-9-2-3-7-8-10-12-16-2-4-1-8 2-10Z" />
                <path d="M54 44c5-2 12 2 13 8 1 6-2 13-6 18-3 4-7 2-8-3-1-6-3-11-3-16 0-3 2-6 4-7Z" />
                <path d="M92 14c12-4 28-3 36 3 4 3 3 9-2 11-7 3-13 2-19 2-7 0-12-2-16-6-3-3-2-8 1-10Z" />
                <path d="M100 32c8-2 18 0 22 6 4 6 2 17-3 25-3 5-8 5-11 0-4-7-5-14-9-20-2-4-2-9 1-11Z" />
                <path d="M132 16c16-6 38-5 54 2 7 3 9 10 3 15-6 5-15 6-22 10-6 3-12 2-17-3-5-5-10-8-18-11-5-2-5-11 0-13Z" />
                <path d="M174 50c7-3 17-2 21 3 3 4 1 10-5 12-6 2-14 1-17-4-2-4-2-9 1-11Z" />
              </g>
              {/* Active click location pings */}
              {[
                [34, 24],
                [46, 31],
                [60, 52],
                [108, 22],
                [112, 42],
                [154, 26],
                [172, 32],
                [186, 56],
              ].map(([cx, cy], idx) => (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="5" fill="#9EE600" fillOpacity="0.28" />
                  <circle cx={cx} cy={cy} r="2.2" fill="#7FB800" />
                </g>
              ))}
            </svg>
          </div>
        </motion.div>
      </div>

      {/* Main centered Hero copy & interactive ShortenBar */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-5 pt-28 pb-12 text-center sm:px-8 sm:pt-32">
        {/* Badge pill */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 flex justify-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-4 py-1.5 font-sans text-xs sm:text-[13px] font-medium text-[#1f2414] shadow-2xs backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#8cc600] shadow-[0_0_8px_rgba(140,198,0,0.7)]"
            />
            {siteConfig.brand.eyebrow}
          </span>
        </motion.div>

        {/* Hero H1 matching reference typography */}
        <h1
          className="font-display text-[#171815] text-[46px] leading-[1.03] font-medium tracking-[-0.035em] sm:text-6xl md:text-[74px] lg:text-[84px]"
          style={{ textWrap: "balance" }}
        >
          {shouldReduceMotion ? (
            <>
              <span className="block">Short links.</span>
              <span className="block">
                Sharper{" "}
                <em className="italic font-normal text-[#82B800]">insight.</em>
              </span>
            </>
          ) : (
            <>
              <motion.span
                className="block"
                initial={{ opacity: 0.001, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                Short links.
              </motion.span>
              <motion.span
                className="block"
                initial={{ opacity: 0.001, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                Sharper{" "}
                <em className="italic font-normal text-[#82B800]">insight.</em>
              </motion.span>
            </>
          )}
        </h1>

        {/* Clean 2-line description */}
        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-5 max-w-[540px] font-sans text-base leading-[1.6] font-normal text-[#2b2d26] sm:text-[18px]"
        >
          {siteConfig.brand.description}
        </motion.p>

        {/* Signature floating white ShortenBar */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 w-full sm:mt-9"
        >
          <ShortenBar idPrefix="hero-shorten" enableShortcut={true} variant="hero" />
        </motion.div>
      </div>

      {/* Bottom 3-column highlight strip anchored across the calm water */}
      <div className="relative z-20 mx-auto w-full max-w-[920px] px-5 pb-9 pt-2 sm:px-8 sm:pb-12">
        <div className="grid grid-cols-1 gap-4 rounded-2xl bg-[#f5efe6]/65 px-5 py-4 backdrop-blur-md border border-white/50 sm:grid-cols-3 sm:gap-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:border-0 sm:divide-x sm:divide-[#171815]/15">
          {HERO_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center justify-start sm:justify-center gap-3 sm:px-6"
              >
                <Icon
                  aria-hidden="true"
                  size={22}
                  strokeWidth={1.6}
                  className="shrink-0 text-[#171815]"
                />
                <div className="text-left">
                  <p className="font-sans text-sm font-semibold leading-tight text-[#171815]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 font-sans text-xs text-[#3b3d35]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
