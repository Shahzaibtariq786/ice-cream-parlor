import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "./Icons";

// e.g. [1, "…", 4, 5, 6, "…", 12]
function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push("…");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total - 1) items.push("…");
  items.push(total);

  return items;
}

/* Reusable footer: "Show [10] per page" + page buttons.
   limit / limitOptions values are strings, e.g. "10".  */
function Pagination({
  page,
  totalPages,
  limit,
  limitOptions,
  onPageChange,
  onLimitChange,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
      <label className="flex items-center gap-2 text-sm text-muted">
        <span>Show</span>
        <span className="relative block w-20">
          <select
            name="limit"
            value={limit}
            onChange={(e) => onLimitChange(e.target.value)}
            className="field appearance-none bg-surface-muted pr-8 scheme-dark"
          >
            {limitOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted">
            <ChevronDownIcon />
          </span>
        </span>
        <span>per page</span>
      </label>

      <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          aria-label="First page"
          onClick={() => onPageChange(1)}
          disabled={page <= 1}
          className="page-btn"
        >
          <ChevronsLeftIcon />
        </button>
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="page-btn"
        >
          <ChevronLeftIcon />
        </button>

        {getPageItems(page, totalPages).map((item, i) =>
          item === "…" ? (
            <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-sm text-muted">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className="page-btn"
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Next page"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="page-btn"
        >
          <ChevronRightIcon />
        </button>
        <button
          type="button"
          aria-label="Last page"
          onClick={() => onPageChange(totalPages)}
          disabled={page >= totalPages}
          className="page-btn"
        >
          <ChevronsRightIcon />
        </button>
      </nav>
    </div>
  );
}

export default Pagination;