import Image from "next/image";
import Link from "next/link";
import bgImage from "../../../public/bg_image.png";
import { siteConfig } from "@/config/site";
import { DemoBanner } from "@/components/layout/demo-banner";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { ArrowLeft, Check, Link2, ShieldCheck } from "lucide-react";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Global fixed background image matching the landing page — zero white fog */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <Image
          src={bgImage}
          alt=""
          fill
          preload
          quality={90}
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Clean floating top bar */}
        <header className="mx-auto flex w-full max-w-[1360px] items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
          <Link
            href={siteConfig.routes.home}
            className="font-display text-[#171815] text-[28px] font-medium tracking-[-0.04em] hover:opacity-80 transition-opacity"
            aria-label={`${siteConfig.brand.name} home`}
          >
            {siteConfig.brand.name.toLowerCase()}
          </Link>

          <Link
            href={siteConfig.routes.home}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-medium text-[#171815] backdrop-blur-md shadow-2xs transition-colors hover:bg-white/85"
          >
            <ArrowLeft aria-hidden="true" size={14} strokeWidth={1.75} />
            <span>Back to home</span>
          </Link>
        </header>

        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <DemoBanner />
        </div>

        {/* Centered editorial grid: frosted glass form card + floating showcase card */}
        <div className="mx-auto flex w-full max-w-[1140px] flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-12">
          <main
            id="main-content"
            tabIndex={-1}
            className="w-full max-w-[460px] mx-auto lg:col-span-6 lg:mx-0 outline-none"
          >
            <div
              className="rounded-[28px] border border-white/85 p-6 sm:p-9"
              style={{
                background: "rgba(252, 249, 243, 0.78)",
                backdropFilter: "blur(22px)",
                WebkitBackdropFilter: "blur(22px)",
                boxShadow:
                  "0 32px 72px -24px rgba(23, 24, 21, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
              }}
            >
              {children}
            </div>
          </main>

          {/* Desktop floating glass preview card matching the hero aesthetic */}
          <aside
            className="hidden lg:flex lg:col-span-6 flex-col items-center justify-center"
            aria-hidden="true"
            style={{ perspective: "1000px" }}
          >
            <div
              className="relative w-full max-w-[390px] space-y-4"
              style={{ transform: "rotateY(-8deg) rotateX(2deg)" }}
            >
              <div
                className="relative rounded-[26px] border border-white/85 p-6"
                style={{
                  background:
                    "linear-gradient(150deg, rgba(255, 255, 255, 0.62) 0%, rgba(248, 244, 236, 0.42) 100%)",
                  backdropFilter: "blur(18px)",
                  WebkitBackdropFilter: "blur(18px)",
                  boxShadow:
                    "0 30px 64px -20px rgba(23, 24, 21, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(163, 230, 53, 0.45)",
                }}
              >
                <div
                  className="pointer-events-none absolute inset-x-8 -bottom-px h-[2px] rounded-full opacity-90"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(163,230,53,0) 0%, rgba(163,230,53,0.95) 50%, rgba(163,230,53,0) 100%)",
                  }}
                />

                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900]">
                      <Link2 size={18} strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#171815] block truncate">
                        {buildShortUrl("launch")}
                      </span>
                      <p className="text-xs text-[#4a4d44] truncate">
                        https://company.example/release
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#8cc600]/35 bg-[#e7eece] px-2.5 py-0.5 text-xs font-semibold text-[#4a6900]">
                    <span className="size-1.5 rounded-full bg-[#8cc600]" />
                    Active
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#171815]/8">
                  <div className="rounded-xl bg-white/75 border border-white/80 p-3">
                    <span className="text-xs font-medium text-[#4a4d44]">
                      Managed links
                    </span>
                    <p className="font-display text-2xl font-medium text-[#171815] tabular-nums mt-0.5">
                      100
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/75 border border-white/80 p-3">
                    <span className="text-xs font-medium text-[#4a4d44]">
                      Analytics history
                    </span>
                    <p className="font-display text-2xl font-medium text-[#171815] tabular-nums mt-0.5">
                      365d
                    </p>
                  </div>
                </div>

                <ul className="mt-4 pt-4 border-t border-[#171815]/8 space-y-2.5 text-xs text-[#2b2d26]">
                  <li className="flex items-center gap-2.5">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e7eece] text-[#4a6900]">
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                    <span>Immutable 6-character Base62 short codes</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e7eece] text-[#4a6900]">
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                    <span>Optional UTC expiration timestamps</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e7eece] text-[#4a6900]">
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                    <span>RFC 9457 error references</span>
                  </li>
                </ul>
              </div>

              <div
                className="rounded-2xl border border-white/80 px-5 py-3.5 flex items-center justify-between"
                style={{
                  background: "rgba(255, 255, 255, 0.58)",
                  backdropFilter: "blur(14px)",
                  WebkitBackdropFilter: "blur(14px)",
                }}
              >
                <div className="flex items-center gap-2 text-xs text-[#171815] font-medium">
                  <ShieldCheck size={16} className="text-[#5a7d00]" strokeWidth={1.6} />
                  <span>Privacy-first redirects</span>
                </div>
                <span className="text-xs font-mono font-medium text-[#4a4d44]">
                  0 raw IPs stored
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
