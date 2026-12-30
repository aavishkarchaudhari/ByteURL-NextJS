import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Database, Lock, ShieldCheck } from "lucide-react";
import bgImage from "../../../public/bg_image.png";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.brand.name} handles account credentials, links, and click analytics.`,
};

const HIGHLIGHTS = [
  { icon: Lock, label: "Argon2id", sub: "Password hashing" },
  { icon: ShieldCheck, label: "0 raw IPs", sub: "Stored in analytics" },
  { icon: Database, label: "365 days", sub: "Click event retention" },
];

export default function PrivacyPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Global fixed background matching the rest of the site — zero fog */}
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
        <Navbar />
        <main
          id="main-content"
          className="mx-auto w-full max-w-[920px] flex-1 px-4 pt-28 pb-20 sm:px-6 sm:pt-32"
        >
          {/* Top navigation & switcher */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              href={siteConfig.routes.home}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-medium text-[#171815] backdrop-blur-md shadow-2xs transition-colors hover:bg-white/85"
            >
              <ArrowLeft aria-hidden="true" size={14} strokeWidth={1.75} />
              <span>Back to home</span>
            </Link>

            <div className="inline-flex rounded-full border border-white/80 bg-white/60 p-1 backdrop-blur-md">
              <span className="inline-flex min-h-8 items-center rounded-full bg-[#171815] px-4 text-xs font-medium text-[#f5efe6]">
                Privacy
              </span>
              <Link
                href="/terms"
                className="inline-flex min-h-8 items-center rounded-full px-4 text-xs font-medium text-[#4a4d44] hover:text-[#171815] transition-colors"
              >
                Terms
              </Link>
            </div>
          </div>

          {/* Header */}
          <header className="mb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-4 py-1.5 font-sans text-xs font-medium text-[#1f2414] backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#8cc600]"
              />
              Legal
            </span>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl md:text-[58px] font-medium leading-[1.06] tracking-[-0.035em] text-[#171815]">
              Privacy <em className="italic font-normal text-[#79ad00]">Policy.</em>
            </h1>
            <p className="mt-3 text-sm font-medium text-[#2b2d26]">
              Effective December 2026 · How {siteConfig.brand.name} protects your
              account and visitor privacy.
            </p>
          </header>

          {/* At-a-glance highlights */}
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-2xl border border-white/85 bg-[#fcfaf6]/70 backdrop-blur-xl px-4 py-3.5 shadow-[0_12px_32px_-16px_rgba(23,24,21,0.14)]"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900]">
                    <Icon aria-hidden="true" size={18} strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="font-display text-lg font-medium leading-tight text-[#171815]">
                      {item.label}
                    </p>
                    <p className="text-xs text-[#4a4d44]">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Frosted glass legal document card */}
          <article
            className="rounded-[26px] border border-white/85 p-6 sm:p-10"
            style={{
              background: "rgba(252, 249, 243, 0.78)",
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
              boxShadow:
                "0 28px 64px -22px rgba(23, 24, 21, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
            }}
          >
            <div className="divide-y divide-[#171815]/10 text-[15px] leading-[1.75] text-[#2f312b]">
              <section className="pb-7 space-y-2.5">
                <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#171815]">
                  1. Account data
                </h2>
                <p>
                  We store the email address and Argon2id password hash required to
                  authenticate your ByteURL account, plus SHA-256 hashes of active
                  refresh and password-reset tokens.
                </p>
              </section>

              <section className="py-7 space-y-2.5">
                <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#171815]">
                  2. Redirect &amp; click analytics privacy
                </h2>
                <p>
                  When someone visits a short link, ByteURL records only the click
                  timestamp, normalized referrer host/path, and user-agent string.
                  Raw visitor IP addresses are not stored in the click-event table.
                  Click analytics events are retained for up to 365 days.
                </p>
              </section>

              <section className="pt-7 space-y-2.5">
                <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#171815]">
                  3. Sessions &amp; revocation
                </h2>
                <p>
                  You can revoke your current session or all active refresh tokens
                  across devices at any time from{" "}
                  <Link
                    href={siteConfig.routes.profileSettings}
                    className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
                  >
                    Account settings
                  </Link>
                  .
                </p>
              </section>
            </div>
          </article>

          {/* Bottom cross-link */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-[#fcfaf6]/65 backdrop-blur-xl px-5 py-4 text-xs text-[#3b3d35]">
            <span>Also review our usage guidelines and account limits.</span>
            <Link
              href="/terms"
              className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
            >
              Read Terms of Service
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
