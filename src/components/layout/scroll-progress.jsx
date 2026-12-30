"use client";

import { motion, useScroll, useSpring, useReducedMotion } from "motion/react";

export function ScrollProgress() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div
      className="h-[2.5px] w-full bg-transparent overflow-hidden"
      role="progressbar"
      aria-label="Page scroll progress"
    >
      <motion.div
        className="h-full bg-gradient-to-r from-[#5a7d00] via-[#8cc600] to-[#a3e635] will-change-transform origin-left"
        style={{ scaleX }}
      />
    </div>
  );
}
