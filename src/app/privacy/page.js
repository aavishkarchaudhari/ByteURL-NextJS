import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.brand.name} handles account credentials, links, and click analytics.`,
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-olive">
          Legal
        </p>
        <h1 className="mt-2 font-display text-4xl font-light text-foreground">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Effective December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              1. Account data
            </h2>
            <p>
              We store the email address and Argon2id password hash required to
              authenticate your ByteURL account, plus SHA-256 hashes of active
              refresh and password-reset tokens.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              2. Redirect &amp; click analytics privacy
            </h2>
            <p>
              When someone visits a short link, ByteURL records only the click
              timestamp, normalized referrer host/path, and user-agent string.
              Raw visitor IP addresses are not stored in the click-event table.
              Click analytics events are retained for up to 365 days.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              3. Sessions &amp; revocation
            </h2>
            <p>
              You can revoke your current session or all active refresh tokens
              across devices at any time from{" "}
              <Link
                href={siteConfig.routes.profileSettings}
                className="text-olive hover:underline"
              >
                Account settings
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
