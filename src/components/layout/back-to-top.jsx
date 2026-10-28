"use client";

import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 500);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="bg-primary text-primary-foreground fixed right-6 bottom-6 z-30 flex size-11 items-center justify-center rounded-full shadow-[var(--shadow-btn)] transition-transform hover:-translate-y-0.5"
    >
      <ArrowUp className="size-4" strokeWidth={1.5} />
    </button>
  );
}
