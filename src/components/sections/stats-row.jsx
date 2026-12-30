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
      className="px-4 sm:px-6 py-8 sm:py-12"
    >
      <div className="max-w-[1200px] mx-auto">
        <Reveal>
          <div className="rounded-[24px] border border-white/80 bg-[#fcfaf6]/65 backdrop-blur-xl shadow-[0_20px_50px_-20px_rgba(23,24,21,0.14)] px-4 py-8 sm:px-6 sm:py-10">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#171815]/10">
              {stats.map((stat) => (
                <div
                  key={stat.id}
                  className="flex flex-col items-center sm:items-start px-4 sm:px-8 py-6 sm:py-0 text-center sm:text-left"
                >
                  <div className="flex items-baseline gap-2.5">
                    <CountUp
                      end={stat.numericValue}
                      suffix={stat.suffix}
                      className="font-display text-4xl sm:text-5xl lg:text-[58px] font-medium leading-none tracking-[-0.03em] text-[#171815]"
                    />
                    {stat.tag ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#e7eece] text-[#4a6900] border border-[#8cc600]/30">
                        {stat.tag}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-2 text-sm text-[#3b3d35] font-medium leading-snug">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

