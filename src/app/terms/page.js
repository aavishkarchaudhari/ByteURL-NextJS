import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata = {
  title: "Terms of Service",
  description: `Terms of service for using ${siteConfig.brand.name}.`,
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-olive">
          Legal
        </p>
        <h1 className="mt-2 font-display text-4xl font-light text-foreground">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Effective December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              1. Acceptable use
            </h2>
            <p>
              ByteURL may only be used to shorten public HTTP and HTTPS URLs for
              lawful purposes. Links pointing to malware, phishing, abusive
              content, or local/private network addresses are prohibited.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              2. Account limits &amp; availability
            </h2>
            <p>
              Each account supports up to 500 managed links. Rate limits apply
              to authentication and link mutations to protect service stability.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              3. Link ownership
            </h2>
            <p>
              You retain control over your destination URLs, link titles,
              expiration timestamps, and enable/disable status inside the{" "}
              <Link
                href={siteConfig.routes.links}
                className="text-olive hover:underline"
              >
                Links dashboard
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
