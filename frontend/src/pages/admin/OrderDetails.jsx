import { Component, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";
import { ChevronDownIcon } from "../../components/common/Icons";
import {
  getAdminOrderById,
  updateOrderStatus,
} from "../../services/orderService";

/* ------------------------------------------------------------------
   Everything this page needs is in this one file (plus Icons.jsx),
   so there are no extra files that can be missing.
------------------------------------------------------------------- */

/* Backend value -> dropdown label */
const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_LABELS = Object.fromEntries(
  STATUS_OPTIONS.map(({ value, label }) => [value, label])
);

/* Solid status pills (colours come from the tokens in index.css) */
const STATUS_STYLES = {
  pending: "bg-status-pending-bg text-status-pending",
  confirmed: "bg-status-shipped-bg text-status-shipped",
  preparing: "bg-status-processing-bg text-status-processing",
  out_for_delivery: "bg-accent text-on-accent",
  delivered: "bg-status-success-bg text-status-success",
  cancelled: "bg-status-danger-bg text-status-danger",
};

const DEFAULT_STATUS_STYLE = "bg-status-neutral-bg text-status-neutral";

function StatusBadge({ status, className = "" }) {
  const style = STATUS_STYLES[status] || DEFAULT_STATUS_STYLE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

// Amounts in Pakistani Rupees, e.g. Rs 1,300
const formatRs = (amount) => `Rs ${Number(amount || 0).toLocaleString("en-PK")}`;

const dateFormatter = new Intl.DateTimeFormat("en-PK", {
  timeZone: "Asia/Karachi",
  weekday: "short",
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

// Never throws on a missing / invalid date
function formatWith(formatter, value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : formatter.format(date);
}

// Item field names differ between projects: adjust the names here if yours are different
function getItemDetails(rawItem) {
  const item = rawItem || {};
  const name = String(
    item.name ?? item.productName ?? item.product?.name ?? "Item"
  );
  const quantity = Number(item.quantity ?? item.qty ?? 1);
  const price = Number(item.price ?? item.unitPrice ?? item.product?.price ?? 0);
  const rawImage = item.image ?? item.product?.image ?? "";
  const image = typeof rawImage === "string" ? rawImage : "";
  const total = Number(item.total ?? item.lineTotal ?? price * quantity);

  return { name, quantity, price, image, total };
}

function DetailRow({ label, children }) {
  return (
    <div className="detail-row">
      <dt className="detail-label">{label}</dt>
      <dd className="detail-value">{children}</dd>
    </div>
  );
}

/* Shows the real error on screen instead of a blank white page */
class OrderErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("OrderDetails crashed:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <p
          role="alert"
          className="rounded-card border-2 border-edge bg-status-danger-bg p-5 font-medium text-status-danger"
        >
          Could not display this order: {String(this.state.error.message || this.state.error)}
        </p>
      );
    }
    return this.props.children;
  }
}

function OrderDetailsContent() {
  const { id } = useParams();

  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Status dropdown
  const [selectedStatus, setSelectedStatus] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  // Load the order once per id
  useEffect(() => {
    let isMounted = true;

    async function loadOrder() {
      setLoading(true);
      setError("");

      try {
        const res = await getAdminOrderById(id);

        if (!isMounted) return;

        setOrderData(res?.order ?? null);
        setSelectedStatus(res?.order?.status ?? "");
      } catch (err) {
        if (!isMounted) return;
        setError(
          err?.response?.data?.message || err?.message || "Failed to load order."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [id]);

  async function handleStatusUpdate() {
    if (!orderData || selectedStatus === orderData.status) return;

    setSavingStatus(true);
    setStatusError("");
    setStatusSuccess("");

    try {
      // PATCH /admin/orders/:id/status  { status }
      const res = await updateOrderStatus(id, selectedStatus);

      // Use the updated order from the API if it sends one, otherwise just the new status
      setOrderData((prev) => ({
        ...prev,
        ...(res?.order || {}),
        status: res?.order?.status ?? selectedStatus,
      }));
      setStatusSuccess("Status updated.");
    } catch (err) {
      setStatusError(
        err?.response?.data?.message || err?.message || "Could not update the status."
      );
    } finally {
      setSavingStatus(false);
    }
  }

  const order = orderData;
  const placer = order?.orderPlacer || {};
  const recipient = order?.recipient || {};
  const items = Array.isArray(order?.items) ? order.items : [];

  // Optional data: only shown when the customer provided it
  const note = placer.note || recipient.note || order?.note || order?.notes || "";

  const statusChanged = order && selectedStatus !== order.status;

  return (
    <section className="space-y-6">
      {/* <PageTitle title="Order Details" subtitle={`Order reference: ${id}`} /> */}

      {loading && <p className="card p-5 text-muted">Loading order...</p>}

      {!loading && error && (
        <p className="rounded-card border-2 border-edge bg-status-danger-bg p-5 font-medium text-status-danger">
          {error}
        </p>
      )}

      {!loading && !error && !order && (
        <p className="card p-5 text-muted">Order not found.</p>
      )}

      {!loading && !error && order && (
        <>
          {/* Header: order number + status, change-status dropdown below */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold sm:text-3xl">
                Order Number{" "}
                <span className="accent-text">#{order.orderNumber}</span>
              </h2>
              <StatusBadge status={order.status} className="px-3 py-1.5 text-sm" />
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <label className="relative w-56">
                <span className="field-label">Change status</span>
                <select
                  name="status"
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value);
                    setStatusError("");
                    setStatusSuccess("");
                  }}
                  className="field appearance-none bg-page pr-9"
                >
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

              <div className="pb-1">
                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={!statusChanged || savingStatus}
                  className="btn"
                >
                  {savingStatus ? "Saving..." : "Update"}
                </button>
              </div>
            </div>

            {statusError && (
              <p
                role="alert"
                className="w-fit rounded-control bg-status-danger-bg px-3 py-2 text-sm font-medium text-status-danger"
              >
                {statusError}
              </p>
            )}
            {statusSuccess && (
              <p
                role="status"
                className="w-fit rounded-control bg-status-success-bg px-3 py-2 text-sm font-medium text-status-success"
              >
                {statusSuccess}
              </p>
            )}
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            {/* LEFT COLUMN */}
            <div className="min-w-0 space-y-6">
              {/* Items summary */}
              <div className="card overflow-hidden">
                <h3 className="card-title">Items Summary</h3>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse">
                    <thead className="bg-surface-muted">
                      <tr>
                        <th className="table-th">Item</th>
                        <th className="table-th text-center">Qty</th>
                        <th className="table-th text-right">Price</th>
                        <th className="table-th text-right">Total Price</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-line">
                      {items.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-8 text-center text-sm text-muted"
                          >
                            No items in this order.
                          </td>
                        </tr>
                      )}

                      {items.map((item, index) => {
                        const { name, quantity, price, image, total } =
                          getItemDetails(item);

                        return (
                          <tr key={item?._id ?? index}>
                            <td className="table-td">
                              <div className="flex items-center gap-3">
                                {image ? (
                                  <img
                                    src={image}
                                    alt=""
                                    className="h-9 w-9 shrink-0 rounded-control object-cover"
                                  />
                                ) : (
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-accent text-sm font-bold text-on-accent">
                                    {name.charAt(0).toUpperCase()}
                                  </span>
                                )}
                                <span className="font-medium text-strong">
                                  {name}
                                </span>
                              </div>
                            </td>
                            <td className="table-td text-center">x {quantity}</td>
                            <td className="table-td text-right">
                              {formatRs(price)}
                            </td>
                            <td className="table-td text-right font-medium text-strong">
                              {formatRs(total)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recipient + order details */}
              <div className="card">
                <h3 className="card-title">Recipient And Order Details</h3>
                <dl>
                  <DetailRow label="Recipient Name">{recipient.name || "—"}</DetailRow>
                  <DetailRow label="Phone Number">
                    {recipient.phone ? (
                      <a href={`tel:${recipient.phone}`} className="hover:underline">
                        {recipient.phone}
                      </a>
                    ) : (
                      "—"
                    )}
                  </DetailRow>
                  {recipient.email && (
                    <DetailRow label="Email">
                      <a href={`mailto:${recipient.email}`} className="hover:underline">
                        {recipient.email}
                      </a>
                    </DetailRow>
                  )}
                  {recipient.whatsapp && (
                    <DetailRow label="WhatsApp">{recipient.whatsapp}</DetailRow>
                  )}
                  <DetailRow label="Order ID">{order._id}</DetailRow>
                  <DetailRow label="Last Updated">
                    {formatWith(dateFormatter, order.updatedAt)},{" "}
                    {formatWith(timeFormatter, order.updatedAt)}
                  </DetailRow>
                </dl>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="min-w-0 space-y-6">
              {/* Order placer (replaces the rider box) */}
              <div className="card">
                <h3 className="card-title">Order Placer Details</h3>
                <dl>
                  <DetailRow label="Name">{placer.name || "—"}</DetailRow>
                  <DetailRow label="Phone No">
                    {placer.phone ? (
                      <a href={`tel:${placer.phone}`} className="hover:underline">
                        {placer.phone}
                      </a>
                    ) : (
                      "—"
                    )}
                  </DetailRow>
                  <DetailRow label="Email">
                    {placer.email ? (
                      <a href={`mailto:${placer.email}`} className="hover:underline">
                        {placer.email}
                      </a>
                    ) : (
                      "—"
                    )}
                  </DetailRow>
                  {placer.whatsapp && (
                    <DetailRow label="WhatsApp">{placer.whatsapp}</DetailRow>
                  )}
                  <DetailRow label="Address">{placer.address || "—"}</DetailRow>
                  {note && <DetailRow label="Notes">{note}</DetailRow>}
                </dl>
              </div>

              {/* Order summary */}
              <div className="card">
                <h3 className="card-title">Order Summary</h3>
                <dl>
                  <DetailRow label="Order Created">
                    {formatWith(dateFormatter, order.createdAt)}
                  </DetailRow>
                  <DetailRow label="Order Time">
                    {formatWith(timeFormatter, order.createdAt)}
                  </DetailRow>
                  <DetailRow label="Subtotal">{formatRs(order.subtotal)}</DetailRow>
                  <DetailRow label="Delivery Fee">
                    {formatRs(order.deliveryFee)}
                  </DetailRow>
                </dl>
              </div>

              {/* Total */}
              <div className="card">
                <div className="detail-row items-center">
                  <span className="text-base font-bold text-strong">Total</span>
                  <span className="text-base font-bold text-strong">
                    {formatRs(order.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Delivery address */}
              <div className="card">
                <h3 className="card-title">Delivery Address</h3>
                <div className="px-5 py-4">
                  <p className="detail-label">Address line :</p>
                  <p className="mt-1 text-sm break-words text-body">
                    {recipient.address || "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function OrderDetails() {
  return (
    <OrderErrorBoundary>
      <OrderDetailsContent />
    </OrderErrorBoundary>
  );
}

export default OrderDetails;