export function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2 py-1 text-xs font-medium ${
        status === "active"
          ? "bg-success-tint text-success-text"
          : "bg-secondary text-muted-foreground"
      }`}
    >
      {status === "active" ? "Active" : "Archived"}
    </span>
  );
}
