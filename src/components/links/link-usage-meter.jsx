export function LinkUsageMeter({ used, limit }) {
  const safeLimit = Math.max(1, limit || 500);
  const percentage = Math.min(100, Math.round((used / safeLimit) * 100));
  const isNearLimit = percentage >= 80;

  return (
    <div
      className="w-full max-w-sm rounded-xl border border-border/80 bg-card/60 p-3.5 shadow-2xs backdrop-blur-sm"
      aria-label={`${used} of ${safeLimit} links used`}
    >
      <div className="mb-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">Link quota</span>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
            Free account
          </span>
        </div>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          <strong className="text-foreground font-semibold">{used}</strong> /{" "}
          {safeLimit}
          <span className="ml-1 text-xs text-muted-foreground/80">
            ({percentage}%)
          </span>
        </span>
      </div>
      <div className="bg-secondary/80 h-2 w-full overflow-hidden rounded-full p-0.5">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isNearLimit ? "bg-amber" : "bg-olive"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
