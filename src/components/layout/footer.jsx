import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";

export function Footer() {
  const { brand, footerLinks } = siteConfig;
  const year = brand.year || 2026;

  return (
    <footer
      aria-label="Site footer"
      className="bg-transparent px-5 pt-20 pb-10 md:px-10 lg:px-[60px]"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Link columns */}
        <div className="grid grid-cols-2 gap-10 md:grid-cols-3">
          {footerLinks.map((group) => (
            <div key={group.category}>
              <h3 className="mb-4 font-sans text-xs font-semibold tracking-[0.07em] text-[var(--text-secondary)] uppercase">
                {group.category}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={
                        link.href.startsWith("http") ? "_blank" : undefined
                      }
                      rel={
                        link.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="text-olive font-sans text-xs font-medium transition-colors hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-border mt-16 flex flex-col items-center gap-4 border-t pt-6 md:flex-row md:justify-between">
          <p className="text-center font-sans text-xs text-[var(--text-secondary)]">
            &copy; {year} {brand.name}. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            {brand.creator && (
              <a
                href={brand.creator.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground inline-flex items-center gap-2.5 font-sans text-xs font-medium text-[var(--text-secondary)] transition-colors"
              >
                {brand.creator.avatar && (
                  <Image
                    src={brand.creator.avatar}
                    alt={brand.creator.name}
                    width={32}
                    height={32}
                    className="size-8 -rotate-12 rounded-full object-cover shadow-[var(--shadow-avatar)]"
                  />
                )}
                <span>Built by {brand.creator.name}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
