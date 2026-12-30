"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "@/lib/cn";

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

export function CountUp({
  end,
  suffix = "",
  duration = 1000,
  className,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  // Initialize to end so server HTML and first paint always show the final value.
  const [value, setValue] = useState(end);
  const [hasStarted, setHasStarted] = useState(false);
  // Ref so the animation guard does not trigger a render cascade.
  const hasAnimatedRef = useRef(false);
  const elementRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion || hasAnimatedRef.current) return;

    const element = elementRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [hasStarted, prefersReducedMotion]);

  useEffect(() => {
    if (!hasStarted || prefersReducedMotion || hasAnimatedRef.current) return;

    hasAnimatedRef.current = true;

    let current = 0;
    let startTimestamp = null;
    let animationFrameId = null;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      current = Math.round(eased * end);
      setValue(current);

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      } else {
        setValue(end);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, [hasStarted, end, duration, prefersReducedMotion]);

  const minChars = String(end).length;
  const isAnimating = value !== end;

  return (
    <span
      ref={elementRef}
      className={cn("inline-block tabular-nums", className)}
      style={{ minWidth: `${minChars}ch` }}
    >
      <span aria-hidden={isAnimating ? "true" : undefined}>
        {value}
        {suffix}
      </span>
      {isAnimating && (
        <span className="sr-only">
          {end}
          {suffix}
        </span>
      )}
    </span>
  );
}
