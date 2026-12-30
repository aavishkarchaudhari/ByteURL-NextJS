import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Globe, Layers, SlidersHorizontal } from "lucide-react";
import bgImage from "../../../public/bg_image.png";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata = {
  title: "Terms of Service",
  description: `Terms of service for using ${siteConfig.brand.name}.`,
};

const HIGHLIGHTS = [
  { icon: Globe, label: "HTTP / HTTPS", sub: "Public URLs only" },
  { icon: Layers, label: "100 links", sub: "Per account limit" },
  { icon: SlidersHorizontal, label: "Full control", sub: "Edit, expire & disable" },
];

export default function TermsPage() {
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
              <Link
                href="/privacy"
                className="inline-flex min-h-8 items-center rounded-full px-4 text-xs font-medium text-[#4a4d44] hover:text-[#171815] transition-colors"
              >
                Privacy
              </Link>
              <span className="inline-flex min-h-8 items-center rounded-full bg-[#171815] px-4 text-xs font-medium text-[#f5efe6]">
                Terms
              </span>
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
              Terms of <em className="italic font-normal text-[#79ad00]">Service.</em>
            </h1>
            <p className="mt-3 text-sm font-medium text-[#2b2d26]">
              Effective December 2026 · Usage rules, limits, and ownership for{" "}
              {siteConfig.brand.name}.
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
                  1. Acceptable use
                </h2>
                <p>
                  ByteURL may only be used to shorten public HTTP and HTTPS URLs for
                  lawful purposes. Links pointing to malware, phishing, abusive
                  content, or local/private network addresses are prohibited.
                </p>
              </section>

              <section className="py-7 space-y-2.5">
                <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#171815]">
                  2. Account limits &amp; availability
                </h2>
                <p>
                  Each account supports up to 100 managed links. Rate limits apply
                  to authentication and link mutations to protect service stability.
                </p>
              </section>

              <section className="pt-7 space-y-2.5">
                <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#171815]">
                  3. Link ownership
                </h2>
                <p>
                  You retain control over your destination URLs, link titles,
                  expiration timestamps, and enable/disable status inside the{" "}
                  <Link
                    href={siteConfig.routes.links}
                    className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
                  >
                    Links dashboard
                  </Link>
                  .
                </p>
              </section>
            </div>
          </article>

          {/* Bottom cross-link */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-[#fcfaf6]/65 backdrop-blur-xl px-5 py-4 text-xs text-[#3b3d35]">
            <span>Want to see how we handle credentials and analytics data?</span>
            <Link
              href="/privacy"
              className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
            >
              Read Privacy Policy
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
