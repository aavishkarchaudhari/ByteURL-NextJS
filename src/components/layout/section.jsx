import { cn } from "@/lib/cn";

export function Section({ id, className, children, ...props }) {
  return (
    <section
      id={id}
      className={cn(
        "px-5 py-10 md:px-10 md:py-[60px] lg:px-[60px] lg:py-20",
        className
      )}
      {...props}
    >
      <div className="mx-auto w-full max-w-[1200px]">{children}</div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  className,
  align = "center",
}) {
  return (
    <div
      className={cn(
        "mb-12 max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <span className="bg-amber-tint text-amber-text mb-4 inline-block rounded-lg px-3 py-1.5 font-sans text-xs font-semibold tracking-[0.07em] uppercase">
          {eyebrow}
        </span>
      )}
      {title && (
        <h2 className="font-display text-foreground text-5xl leading-[1.1] font-light tracking-[-0.05em] md:text-[68px]">
          {title}
        </h2>
      )}
      {description && (
        <p className="mt-4 font-sans text-base leading-[1.8] text-[var(--text-secondary)] md:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
