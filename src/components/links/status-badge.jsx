export function StatusBadge({ status }) {
  const isActive = status === "active";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
        isActive
          ? "border-success/20 bg-success-tint text-success-text"
          : "border-border/60 bg-secondary/80 text-muted-foreground"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${
          isActive ? "bg-success" : "bg-muted-foreground/60"
        }`}
      />
      <span>{isActive ? "Active" : "Archived"}</span>
    </span>
  );
}
