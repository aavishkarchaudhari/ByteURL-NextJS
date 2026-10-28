export function LinkListSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading links" role="status">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          className="bg-secondary/60 h-16 animate-pulse rounded-xl"
          key={index}
        />
      ))}
      <span className="sr-only">Loading links</span>
    </div>
  );
}
