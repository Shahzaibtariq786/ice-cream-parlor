import PageTitle from "../../components/common/PageTitle";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { getAdminOrders } from "../../services/orderService";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  SearchIcon,
  SortIcon,
  MessageIcon,
  KebabIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "../../components/common/Icons";

/* Backend value -> dropdown label. Single source of truth for the select AND the badges. */
const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

// "Show ... per page" options (the first one is the default)
const ORDERS_LIMIT = [
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
  { value: "100", label: "100" },
];
const DEFAULT_LIMIT = ORDERS_LIMIT[0].value;

const STATUS_LABELS = Object.fromEntries(
  STATUS_OPTIONS.map(({ value, label }) => [value, label])
);

/* Solid status pills. Colours come from the tokens in index.css.
   Keep the class names as full literal strings so Tailwind can detect them. */
const STATUS_STYLES = {
  pending: "bg-status-pending-bg text-status-pending",
  confirmed: "bg-status-shipped-bg text-status-shipped",
  preparing: "bg-status-processing-bg text-status-processing",
  out_for_delivery: "bg-accent text-on-accent",
  delivered: "bg-status-success-bg text-status-success",
  cancelled: "bg-status-danger-bg text-status-danger",
};

const DEFAULT_STATUS_STYLE = "bg-status-neutral-bg text-status-neutral";

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || DEFAULT_STATUS_STYLE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

// Only accept known status values coming from the URL
const validStatus = (value) =>
  STATUS_OPTIONS.some((option) => option.value === value) ? value : "";

// Only accept known "per page" values coming from the URL
const validLimit = (value) =>
  ORDERS_LIMIT.some((option) => option.value === value) ? value : DEFAULT_LIMIT;

/* Total number of pages from the API's `pagination` object.
   Adjust the field names here if your backend uses different ones. */
function getTotalPages(pagination, limit) {
  if (!pagination) return 1;

  const direct = Number(pagination.totalPages ?? pagination.pages);
  if (direct > 0) return direct;

  const total = Number(
    pagination.total ?? pagination.totalOrders ?? pagination.totalItems
  );
  if (total > 0) return Math.ceil(total / Number(limit));

  return 1;
}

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

function ManageOrders() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState(null);

  // Filter inputs (initialised from the URL)
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [from, setFrom] = useState(searchParams.get("from") || "");
  const [to, setTo] = useState(searchParams.get("to") || "");
  const [status, setStatus] = useState(validStatus(searchParams.get("status")));
  const [filterError, setFilterError] = useState("");

  // Pagination values live in the URL too (?page=2&limit=25)
  const orderLimit = validLimit(searchParams.get("limit"));
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const totalPages = getTotalPages(pagination, orderLimit);

  // Keep the inputs in sync when the URL changes (back/forward buttons, shared links, Reset)
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setFrom(searchParams.get("from") || "");
    setTo(searchParams.get("to") || "");
    setStatus(validStatus(searchParams.get("status")));
  }, [searchParams]);

  // Fetch whenever anything in the URL changes
  useEffect(() => {
    let isMounted = true;
    // { search, from, to, status, page, limit }
    const params = {
      ...Object.fromEntries(searchParams),
      page: String(page),
      limit: orderLimit,
    };

    async function getOrder() {
      setLoading(true);
      setError("");

      try {
        // NOTE: getAdminOrders must forward `params` as query params to your API
        const res = await getAdminOrders(params);

        if (!isMounted) return;

        if (res?.orders) {
          setOrders(res.orders);
        }

        if (res?.pagination) {
          setPagination(res.pagination);
        }
      } catch (err) {
        if (!isMounted) return;
        setError(err?.message || "Failed to fetch orders.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    getOrder();

    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  /* The one function that writes to the URL.
     - merges the changes into the current params
     - empty values are removed (clean URL)
     - any change other than `page` sends the user back to page 1 */
  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });

    if (!("page" in changes)) next.delete("page");

    setSearchParams(next);
  }

  // Dates: YYYY-MM-DD strings compare correctly as text
  function handleFromChange(e) {
    const value = e.target.value;
    setFrom(value);

    if (value && to && value > to) {
      setFilterError("The From date must be on or before the To date.");
      return;
    }
    setFilterError("");
    updateParams({ from: value });
  }

  function handleToChange(e) {
    const value = e.target.value;
    setTo(value);

    if (value && from && from > value) {
      setFilterError("The From date must be on or before the To date.");
      return;
    }
    setFilterError("");
    updateParams({ to: value });
  }

  function handleStatusChange(e) {
    const value = e.target.value;
    setStatus(value);
    updateParams({ status: value });
  }

  function handleLimitChange(e) {
    const value = e.target.value;
    updateParams({ limit: value === DEFAULT_LIMIT ? "" : value });
  }

  function goToPage(n) {
    if (n < 1 || n > totalPages || n === page) return;
    updateParams({ page: n > 1 ? String(n) : "" });
  }

  // Search: applies after the user stops typing for 400ms...
  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === (searchParams.get("search") || "")) return;

    const timer = setTimeout(() => updateParams({ search: trimmed }), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // ...or immediately when Enter is pressed
  function handleSearchKeyDown(e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    updateParams({ search: search.trim() });
  }

  const dateFormatter = new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const timeFormatter = new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <section className="space-y-6">
      <PageTitle
        title="Manage Orders"
        subtitle="Review and manage customer orders."
      />

      <div className="card overflow-hidden">
        {/* Toolbar: stays mounted while data loads */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-wrap items-end justify-between gap-3 border-b border-line p-4"
        >
          <label className="relative w-full sm:max-w-xs">
            <span className="sr-only">Search orders</span>
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
              <SearchIcon />
            </span>
            <input
              type="text"
              name="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search orders..."
              className="search-field bg-surface-muted"
            />
          </label>

          {/* From date, To date, Status, Reset, Sort: one row */}
          <div className="flex flex-wrap items-end gap-3">
            <label className="w-40">
              <span className="field-label">From date</span>
              <input
                type="date"
                name="from"
                value={from}
                max={to || undefined}
                onChange={handleFromChange}
                className="field bg-surface-muted scheme-dark"
              />
            </label>

            <label className="w-40">
              <span className="field-label">To date</span>
              <input
                type="date"
                name="to"
                value={to}
                min={from || undefined}
                onChange={handleToChange}
                className="field bg-surface-muted scheme-dark"
              />
            </label>

            <label className="relative w-48">
              <span className="field-label">Status</span>
              <select
                name="status"
                value={status}
                onChange={handleStatusChange}
                className="field appearance-none bg-surface-muted pr-9 scheme-dark"
              >
                <option value="">All statuses</option>
                {STATUS_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 bottom-3 text-muted">
                <ChevronDownIcon />
              </span>
            </label>

            <div className="flex items-center gap-3 pb-1">
              <button
                type="reset"
                onClick={() => {
                  setFilterError("");
                  setSearchParams("");
                }}
                className="btn-outline"
              >
                Reset
              </button>
              <button type="button" className="btn-outline">
                <SortIcon />
                Sort
              </button>
            </div>
          </div>

          {filterError && (
            <p
              role="alert"
              className="w-full rounded-control bg-status-danger-bg px-3 py-2 text-sm font-medium text-status-danger"
            >
              {filterError}
            </p>
          )}
        </form>

        {loading && <p className="p-5 text-muted">Loading orders...</p>}

        {!loading && error && (
          <p className="m-4 rounded-control bg-status-danger-bg p-4 font-medium text-status-danger">
            {error}
          </p>
        )}

        {/* Table (scrolls sideways on small screens) */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead className="bg-surface-muted">
                <tr>
                  <th className="table-th w-12">#</th>
                  <th className="table-th">Order No.</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Recepient</th>
                  <th className="table-th">Address</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {orders.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-10 text-center text-sm text-muted"
                    >
                      No orders found.
                    </td>
                  </tr>
                )}

                {orders.map((order, index) => {
                  const createdAt = new Date(order.createdAt);

                  return (
                    <tr
                      key={order._id}
                      className="singleOrder transition-colors hover:bg-hover"
                    >
                      {/* numbering continues across pages */}
                      <td className="table-td text-muted">
                        {(page - 1) * Number(orderLimit) + index + 1}
                      </td>

                      <td className="table-td font-semibold text-strong">
                        {order.orderNumber}
                      </td>

                      <td className="table-td">
                        <div>{dateFormatter.format(createdAt)}</div>
                        <div className="text-xs text-muted">
                          {timeFormatter.format(createdAt)}
                        </div>
                      </td>

                      <td className="table-td">{order.items.length}</td>

                      <td className="table-td font-medium text-strong">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="table-td">{order.recipient.name}</td>
                      <td className="table-td max-w-[240px] truncate">
                        {order.recipient.address}
                      </td>

                      <td className="table-td">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="table-td">
                        <div className="flex items-center justify-end gap-1 text-muted">
                          <button
                            type="button"
                            aria-label="View messages"
                            className="rounded-md p-1.5 transition-colors hover:bg-surface-hover hover:text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/60"
                          >
                            <MessageIcon />
                          </button>
                          <button
                            type="button"
                            aria-label="More actions"
                            className="rounded-md p-1.5 transition-colors hover:bg-surface-hover hover:text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/60"
                          >
                            <KebabIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer: "Show [10] per page" + pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
          <label className="flex items-center gap-2 text-sm text-muted">
            <span>Show</span>
            <span className="relative block w-20">
              <select
                name="limit"
                value={orderLimit}
                onChange={handleLimitChange}
                className="field appearance-none bg-surface-muted pr-8 scheme-dark"
              >
                {ORDERS_LIMIT.map(({ value, label }) => (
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
              onClick={() => goToPage(1)}
              disabled={page <= 1}
              className="page-btn"
            >
              <ChevronsLeftIcon />
            </button>
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => goToPage(page - 1)}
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
                  onClick={() => goToPage(item)}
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
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages}
              className="page-btn"
            >
              <ChevronRightIcon />
            </button>
            <button
              type="button"
              aria-label="Last page"
              onClick={() => goToPage(totalPages)}
              disabled={page >= totalPages}
              className="page-btn"
            >
              <ChevronsRightIcon />
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
}

export default ManageOrders;