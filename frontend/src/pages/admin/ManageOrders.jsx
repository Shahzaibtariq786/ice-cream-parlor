import PageTitle from "../../components/common/PageTitle";
import { useState, useEffect } from "react";
import { getAdminOrders } from "../../services/orderService";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  SearchIcon,
  SortIcon,
  FilterIcon,
  MessageIcon,
  KebabIcon,
} from "../../components/common/Icons";

/* Status colours come from the tokens in index.css (light + dark handled there).
   Keep the class names as full literal strings so Tailwind can detect them. */
const STATUS_STYLES = {
  pending: "bg-status-pending-bg text-status-pending ring-status-pending-ring",
  processing: "bg-status-processing-bg text-status-processing ring-status-processing-ring",
  shipped: "bg-status-shipped-bg text-status-shipped ring-status-shipped-ring",
  delivered: "bg-status-success-bg text-status-success ring-status-success-ring",
  complete: "bg-status-success-bg text-status-success ring-status-success-ring",
  completed: "bg-status-success-bg text-status-success ring-status-success-ring",
  cancelled: "bg-status-danger-bg text-status-danger ring-status-danger-ring",
  canceled: "bg-status-danger-bg text-status-danger ring-status-danger-ring",
};

const DEFAULT_STATUS_STYLE =
  "bg-status-neutral-bg text-status-neutral ring-status-neutral-ring";

function StatusBadge({ status }) {
  const style = STATUS_STYLES[String(status).toLowerCase()] || DEFAULT_STATUS_STYLE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState([]);
  const [page, setPage] = useState("");
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function getOrder() {
      setLoading(true);
      setError("");

      try {
        const res = await getAdminOrders();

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
  }, []);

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

      {loading && <p className="card p-5 text-muted">Loading orders...</p>}

      {!loading && error && (
        <p className="card p-5 text-status-danger">{error}</p>
      )}

      {!loading && !error && (
        <div className="card overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
            <label className="relative w-full sm:max-w-xs">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
                <SearchIcon />
              </span>
              <input
                type="text"
                placeholder="Search orders..."
                className="search-field bg-surface-muted"
              />
            </label>

            <div className="flex items-center gap-2">
              <button type="button" className="btn-outline">
                <SortIcon />
                Sort
              </button>
              <button type="button" className="btn-outline">
                <FilterIcon />
                Filter
              </button>
            </div>
          </div>

          {/* Table (scrolls sideways on small screens) */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead className="bg-surface-muted">
                <tr>
                  <th className="table-th w-12">#</th>
                  <th className="table-th">Order No.</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Address</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-sm text-muted">
                      No orders yet. New orders will appear here.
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
                      <td className="table-td text-muted">{index + 1}</td>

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
                            className="rounded-md p-1.5 transition-colors hover:bg-hover hover:text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                          >
                            <MessageIcon />
                          </button>
                          <button
                            type="button"
                            aria-label="More actions"
                            className="rounded-md p-1.5 transition-colors hover:bg-hover hover:text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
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
        </div>
      )}
    </section>
  );
}

export default ManageOrders;