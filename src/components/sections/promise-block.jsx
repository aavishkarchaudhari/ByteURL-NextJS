import { ArrowRight, CheckCircle2, Database, Globe, Lock, Server, Zap } from "lucide-react";
import { Reveal } from "@/components/layout/reveal";

const PIPELINE_STEPS = [
  {
    icon: Globe,
    label: "Edge request",
    meta: "GET /{code}",
  },
  {
    icon: Zap,
    label: "Cache lookup",
    meta: "L1 Caffeine + Redis",
  },
  {
    icon: Server,
    label: "302 redirect",
    meta: "Immediate Location",
  },
  {
    icon: Database,
    label: "Async click log",
    meta: "365d · No raw IPs",
  },
];

export function PromiseBlock() {
  const commitments = [
    {
      icon: Server,
      title: "Redirects stay out of the way",
      description:
        "Short link redirects are served directly by the backend with Redis and in-memory caching, keeping click resolution decoupled from analytics writes.",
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
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-4 py-1.5 font-sans text-xs font-medium text-[#1f2414] backdrop-blur-sm">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#8cc600]" />
            Built for production
          </span>

          <h2
            className="font-display text-4xl sm:text-5xl lg:text-[58px] font-medium leading-[1.08] text-[#171815] tracking-[-0.035em] max-w-3xl mx-auto"
            style={{ textWrap: "balance" }}
          >
            Redirects stay <em className="italic font-normal text-[#79ad00]">out of the way.</em>
          </h2>

          <p className="text-base sm:text-lg text-[#2b2d26] max-w-2xl mx-auto mt-5 leading-relaxed">
            Short link resolution is decoupled from the dashboard so every click
            reaches its destination without waiting on analytics persistence.
          </p>

          {/* Clean glass architectural flow strip */}
          <div className="mt-10 rounded-[24px] border border-white/85 bg-[#fcfaf6]/68 backdrop-blur-xl p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(23,24,21,0.16)]">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
              {PIPELINE_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="relative flex items-center gap-3">
                    <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#171815]/8 bg-white/75 p-3.5 text-left">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e7eece] text-[#4a6900]">
                        <Icon aria-hidden="true" size={18} strokeWidth={1.6} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171815] truncate">
                          {step.label}
                        </p>
                        <p className="font-mono text-xs text-[#4a4d44] truncate">
                          {step.meta}
                        </p>
                      </div>
                    </div>
                    {index < PIPELINE_STEPS.length - 1 && (
                      <ArrowRight
                        aria-hidden="true"
                        size={15}
                        strokeWidth={1.75}
                        className="hidden lg:block shrink-0 text-[#6c9c00]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 text-left">
            {commitments.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group flex flex-col"
                >
                  <div className="flex h-full flex-col p-6 rounded-[20px] bg-[#fcfaf6]/68 backdrop-blur-xl border border-white/85 shadow-[0_16px_40px_-18px_rgba(23,24,21,0.14)] transition-all duration-200 group-hover:bg-[#fcfaf6]/82 group-hover:-translate-y-0.5">
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="w-10 h-10 rounded-full bg-[#e7eece] flex items-center justify-center text-[#4a6900]">
                        <Icon className="w-5 h-5" strokeWidth={1.6} />
                      </div>
                    </div>
                    <h3 className="font-heading font-semibold text-base text-[#171815] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#3b3d35] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
