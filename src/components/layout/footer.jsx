import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";

const SOCIAL_ICONS = {
  LinkedIn: (
    <svg viewBox="0 0 16 16" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
      <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z" />
    </svg>
  ),
  GitHub: (
    <svg viewBox="0 0 16 16" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
    </svg>
  ),
  Discord: (
    <svg viewBox="0 0 16 16" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
      <path d="M13.545 2.907a13.2 13.2 0 0 0-3.257-1.011.05.05 0 0 0-.052.025c-.141.25-.297.577-.406.833a12.2 12.2 0 0 0-3.658 0 8 8 0 0 0-.412-.833.05.05 0 0 0-.052-.025c-1.125.194-2.22.534-3.257 1.011a.04.04 0 0 0-.021.018C.356 6.024-.213 9.047.066 12.032q.003.022.021.037a13.3 13.3 0 0 0 3.995 2.02.05.05 0 0 0 .056-.019q.463-.63.818-1.329a.05.05 0 0 0-.01-.059l-.018-.011a8.9 8.9 0 0 1-1.248-.595.05.05 0 0 1-.02-.066.05.05 0 0 1 .015-.019c.084-.063.168-.129.248-.195a.05.05 0 0 1 .051-.007c2.619 1.196 5.454 1.196 8.041 0a.05.05 0 0 1 .053.007q.121.1.248.195a.05.05 0 0 1-.004.085 8.3 8.3 0 0 1-1.249.594.05.05 0 0 0-.03.03.05.05 0 0 0 .003.041c.24.465.515.909.817 1.329a.05.05 0 0 0 .056.019 13.2 13.2 0 0 0 4.001-2.02.05.05 0 0 0 .021-.037c.334-3.451-.559-6.449-2.366-9.106a.03.03 0 0 0-.02-.019m-8.198 7.307c-.789 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.45.73 1.438 1.613 0 .888-.637 1.612-1.438 1.612m5.316 0c-.788 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.451.73 1.438 1.613 0 .888-.631 1.612-1.438 1.612" />
    </svg>
  ),
};

export function Footer() {
  const { brand, footerLinks, socialLinks } = siteConfig;
  const year = brand.year || 2026;

  return (
    <footer
      aria-label="Site footer"
      className="bg-[#fcfaf6]/68 backdrop-blur-xl border-t border-white/80 px-4 sm:px-6 pt-16 pb-12"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Link columns */}
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link
              href="/"
              className="font-display text-[#171815] text-[28px] font-medium tracking-[-0.04em] inline-block"
            >
              {brand.name.toLowerCase()}
            </Link>
            <p className="max-w-[240px] font-sans text-xs leading-relaxed text-[var(--text-secondary)]">
              {brand.description}
            </p>
          </div>
          {footerLinks.map((group) => (
            <div key={group.category}>
              <h3 className="mb-4 font-sans text-xs font-semibold tracking-[0.07em] text-[var(--text-secondary)] uppercase">
                {group.category}
              </h3>
              {group.category === "Connect" && Array.isArray(socialLinks) && socialLinks.length > 0 ? (
                <ul className="flex flex-wrap items-center gap-3 pt-1">
                  {socialLinks.map((item) => {
                    const icon = SOCIAL_ICONS[item.name];
                    return (
                      <li key={item.name} className="relative">
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          aria-label={item.name}
                          className="group relative flex size-10 items-center justify-center rounded-full border border-border/80 bg-card text-[var(--text-secondary)] shadow-xs transition-all duration-300 hover:border-transparent hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--olive)]"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-0 w-full rounded-full transition-all duration-300 ease-in-out group-hover:h-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
                            {icon}
                          </span>
                          <span
                            role="tooltip"
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded px-2 py-0.5 text-xs font-medium text-white shadow-xs whitespace-nowrap opacity-0 transition-all duration-200 ease-out group-hover:-top-9 group-hover:opacity-100 z-20"
                            style={{ backgroundColor: item.color }}
                          >
                            {item.name}
                          </span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {group.links.map((link) => {
                    if (!link.href) {
                      return (
                        <li key={link.label} className="flex items-center gap-2">
                          <span className="font-sans text-xs font-medium text-[var(--text-secondary)]">
                            {link.label}
                          </span>
                          <span className="rounded-full border border-border/60 bg-secondary/80 px-1.5 py-0.5 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                            Soon
                          </span>
                        </li>
                      );
                    }
                    const isExternal = link.href.startsWith("http");
                    return (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          target={isExternal ? "_blank" : undefined}
                          rel={isExternal ? "noopener noreferrer nofollow" : undefined}
                          className="text-[#1f2414] font-sans text-xs font-medium transition-colors hover:text-[#4a6900] hover:underline decoration-[#8cc600] underline-offset-4"
                        >
                          {link.label}
                          {isExternal && (
                            <span className="sr-only"> (opens in a new tab)</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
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
                rel="noopener noreferrer nofollow"
                className="hover:text-foreground inline-flex items-center gap-2.5 font-sans text-xs font-medium text-[var(--text-secondary)] transition-colors"
              >
                {brand.creator.avatar && (
                  <Image
                    src={brand.creator.avatar}
                    alt={brand.creator.name}
                    width={32}
                    height={32}
                    sizes="32px"
                    className="size-8 -rotate-12 rounded-full object-cover shadow-[var(--shadow-avatar)]"
                  />
                )}
                <span>Built by {brand.creator.name}</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
