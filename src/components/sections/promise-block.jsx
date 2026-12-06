import { CheckCircle2, Lock, Server } from "lucide-react";
import { Reveal } from "@/components/layout/reveal";

export function PromiseBlock() {
  const commitments = [
    {
      icon: Server,
      title: "Redirects stay out of the way",
      description:
        "Short link redirects are served directly by the backend with Redis and in-memory caching, keeping click resolution fast even during analytics ingestion.",
    },
    {
      icon: Lock,
      title: "Privacy-first click tracking",
      description:
        "Totals, 365-day daily click history, referrers, and user agents are recorded asynchronously without storing raw visitor IP addresses.",
    },
    {
      icon: CheckCircle2,
      title: "Explicit link lifecycle & errors",
      description:
        "Disabled links return 404, expired links return 410, and every API failure includes a structured RFC 9457 correlation ID.",
    },
  ];

  return (
    <section
      id="promise"
      aria-label="ByteURL architecture highlights"
      className="py-16 sm:py-24 bg-transparent"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <span className="inline-block rounded-lg bg-[var(--amber-tint)] px-3 py-1.5 font-sans text-xs font-semibold tracking-[0.07em] uppercase text-[var(--amber-text)] border border-[var(--amber)]/20 mb-4">
            Built for production
          </span>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-[52px] font-light leading-[1.2] text-foreground tracking-tight max-w-3xl mx-auto">
            Redirects stay out of the way.
          </h2>

          <p className="text-base sm:text-lg text-[#5E5E5E] max-w-2xl mx-auto mt-5 leading-relaxed">
            Short link resolution is decoupled from the dashboard so every click
            reaches its destination quickly and reliably.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 text-left">
            {commitments.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-[16px] bg-card/60 border border-[var(--border-soft)] flex flex-col shadow-2xs hover:shadow-card hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--sand)] flex items-center justify-center text-[var(--olive)]">
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                  </div>
                  <h3 className="font-sans font-medium text-base text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5E5E5E] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
