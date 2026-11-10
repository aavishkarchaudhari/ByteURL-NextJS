import { buildStats } from "@/lib/stats/buildStats";
import { CountUp } from "./count-up";
import { Reveal } from "@/components/layout/reveal";

export function StatsRow() {
  const stats = buildStats();

  if (!stats || stats.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Product facts"
      className="border-y border-[var(--border-soft)] bg-transparent py-12 sm:py-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-soft)]">
            {stats.map((stat) => (
              <div
                key={stat.id}
                className="flex flex-col items-center sm:items-start px-4 sm:px-8 py-6 sm:py-0 text-center sm:text-left"
              >
                <div className="flex items-baseline gap-2.5">
                  <CountUp
                    end={stat.numericValue}
                    suffix={stat.suffix}
                    className="font-display text-4xl sm:text-5xl lg:text-[56px] font-light leading-none tracking-tight text-foreground"
                  />
                  {stat.tag ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--amber-tint)] text-[var(--amber-text)] border border-[var(--border-soft)]">
                      {stat.tag}
                    </span>
                  ) : null}
                </div>
                <span className="mt-2 text-sm text-[var(--text-secondary)] font-medium leading-snug">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

