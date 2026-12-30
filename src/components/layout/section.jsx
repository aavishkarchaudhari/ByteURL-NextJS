import { cn } from "@/lib/cn";

export function Section({ id, className, children, ...props }) {
  return (
    <section
      id={id}
      className={cn(
        "px-4 sm:px-6 py-16 sm:py-24",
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
  accent,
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
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-4 py-1.5 font-sans text-xs font-medium text-[#1f2414] shadow-2xs backdrop-blur-sm">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-[#8cc600] shadow-[0_0_6px_rgba(140,198,0,0.65)]"
          />
          {eyebrow}
        </span>
      )}
      {title && (
        <h2
          className="font-display text-[#171815] text-4xl leading-[1.06] font-medium tracking-[-0.035em] sm:text-5xl md:text-[58px]"
          style={{ textWrap: "balance" }}
        >
          {title}
          {accent ? (
            <>
              {" "}
              <em className="italic font-normal text-[#79ad00]">{accent}</em>
            </>
          ) : null}
        </h2>
      )}
      {description && (
        <p className="mt-4 font-sans text-base leading-[1.65] text-[#2b2d26] md:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
