"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/layout/reveal";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  QrCode,
  Route,
  Tag,
  Users,
} from "lucide-react";

const ICON_MAP = {
  QrCode,
  Clock,
  FileSpreadsheet,
  Tag,
  Users,
  Route,
};

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window === "undefined") return () => {};
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      mediaQuery.addEventListener("change", notify);
      return () => mediaQuery.removeEventListener("change", notify);
    },
    () =>
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false,
    () => false
  );
}

export function FeatureCarousel() {
  const items = siteConfig.featureCarousel || [];
  const trackRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [visibleSlides, setVisibleSlides] = useState(() =>
    items.map((_, i) => i < 3)
  );

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 10);
    setCanScrollNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;

    const slides = track.querySelectorAll("[data-slide-index]");
    if (!slides.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleSlides((prev) => {
          const next = [...prev];
          let changed = false;
          entries.forEach((entry) => {
            const idx = Number(entry.target.getAttribute("data-slide-index"));
            if (!Number.isNaN(idx) && next[idx] !== entry.isIntersecting) {
              next[idx] = entry.isIntersecting;
              changed = true;
            }
          });
          return changed ? next : prev;
        });
      },
      {
        root: track,
        threshold: 0.4,
      }
    );

    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [items.length]);

  const handlePrev = () => {
    if (!trackRef.current) return;
    const cardWidth = trackRef.current.firstElementChild?.clientWidth || 344;
    trackRef.current.scrollBy({
      left: -(cardWidth + 24),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const handleNext = () => {
    if (!trackRef.current) return;
    const cardWidth = trackRef.current.firstElementChild?.clientWidth || 344;
    trackRef.current.scrollBy({
      left: cardWidth + 24,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  if (!items.length) return null;

  return (
    <section
      id="capabilities"
      aria-label="Features carousel"
      className="py-16 sm:py-24 bg-background relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          {/* Header with Title and Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--olive)]">
              Capabilities
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-light text-foreground tracking-tight mt-2">
              Everything a link needs.
            </h2>
            <p className="text-base sm:text-lg text-[#5E5E5E] mt-3 max-w-xl">
              From a first short link to a team-wide link program.
            </p>
          </div>

          {/* Carousel Buttons */}
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              disabled={!canScrollPrev}
              aria-label="Previous slide"
              className="w-11 h-11 rounded-full bg-[var(--olive)] text-[#F5EFE6] flex items-center justify-center hover:bg-[var(--olive-deep)] active:scale-95 transition-all shadow-[var(--shadow-btn)] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--olive)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!canScrollNext}
              aria-label="Next slide"
              className="w-11 h-11 rounded-full bg-[var(--olive)] text-[#F5EFE6] flex items-center justify-center hover:bg-[var(--olive-deep)] active:scale-95 transition-all shadow-[var(--shadow-btn)] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--olive)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Carousel Region */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Everything a link needs"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--olive)] focus-visible:ring-offset-2"
        >
          {/* Scroll Track */}
          <div
            ref={trackRef}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 pt-1 scroll-smooth scrollbar-none"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {items.map((item, index) => {
              const Icon = ICON_MAP[item.icon] || Tag;
              const isShipped = Boolean(
                siteConfig.features && siteConfig.features[item.featureFlag]
              );
              const isVisible = Boolean(visibleSlides[index]);

              return (
                <div
                  key={item.id}
                  data-slide-index={index}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${items.length}`}
                  inert={!isVisible ? true : undefined}
                  className="w-[280px] sm:w-[344px] flex-shrink-0 snap-start flex flex-col rounded-[20px] bg-card border border-[var(--border-soft)] overflow-hidden shadow-2xs hover:shadow-card hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image area with warm gradient and glass stat chip */}
                  <div className="h-[200px] sm:h-[220px] bg-gradient-to-br from-[#5A5E33]/15 via-[#E6DED5]/50 to-[#D1762C]/20 relative flex items-center justify-center p-6 border-b border-[var(--border-soft)]">
                    <div className="w-16 h-16 rounded-2xl bg-background/80 shadow-sm flex items-center justify-center text-[var(--olive)] border border-[var(--border-soft)]">
                      <Icon className="w-8 h-8" strokeWidth={1.5} />
                    </div>

                    {/* Glass overlay card containing stat chip and Soon badge */}
                    <div className="absolute bottom-3 left-3 right-3 rounded-[16px] px-3.5 py-2.5 bg-[#F5EFE6]/60 backdrop-blur-[6px] border border-white/60 flex items-center justify-between shadow-sm">
                      <span className="text-xs font-semibold text-foreground tracking-tight">
                        {item.statChip}
                      </span>
                      {isShipped ? (
                        <span className="text-[11px] font-medium text-[var(--success-text)] bg-[var(--success-tint)] px-2 py-0.5 rounded-full border border-[var(--border-soft)]">
                          Ready
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-[#5E5E5E] bg-[var(--sand)] px-2 py-0.5 rounded-full border border-[var(--border-soft)]">
                          Soon
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="font-display text-2xl font-light text-foreground tracking-tight mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#5E5E5E] leading-[1.8]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}

