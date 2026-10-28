export function LinkPagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Link pagination"
      className="mt-5 flex items-center justify-between"
    >
      <button
        className="border-border min-h-11 rounded-lg border px-3 text-sm disabled:opacity-50"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span aria-live="polite" className="text-muted-foreground text-sm">
        Page {page} of {totalPages}
      </span>
      <button
        className="border-border min-h-11 rounded-lg border px-3 text-sm disabled:opacity-50"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
