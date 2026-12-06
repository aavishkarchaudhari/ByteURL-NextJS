export function StatusBadge({ status, isExpired = false }) {
  const normalized = String(status ?? "ACTIVE").toUpperCase();
  const isDisabled = normalized === "DISABLED" || normalized === "ARCHIVED";

  let label = "Active";
  let badgeClass = "border-success/20 bg-success-tint text-success-text";
  let dotClass = "bg-success";

  if (isDisabled) {
    label = "Disabled";
    badgeClass = "border-border/60 bg-secondary/80 text-muted-foreground";
    dotClass = "bg-muted-foreground/60";
  } else if (isExpired) {
    label = "Expired";
    badgeClass = "border-amber/30 bg-amber-tint text-amber-text";
    dotClass = "bg-amber";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${badgeClass}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dotClass}`} />
      <span>{label}</span>
    </span>
  );
}
