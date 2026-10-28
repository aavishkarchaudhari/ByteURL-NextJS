export function LinkUsageMeter({ used, limit }) {
  const percentage = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div
      className="w-full max-w-xs"
      aria-label={`${used} of ${limit} links used`}
    >
      <div className="text-muted-foreground mb-2 flex justify-between text-sm">
        <span>Link usage</span>
        <span>
          {used} of {limit}
        </span>
      </div>
      <div className="bg-secondary h-2 overflow-hidden rounded-full">
        <div
          className="bg-olive h-full rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
