/* Backend value -> dropdown label. Single source of truth for selects AND badges. */
export const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export const STATUS_LABELS = Object.fromEntries(
  STATUS_OPTIONS.map(({ value, label }) => [value, label])
);

/* Solid status pills. Colours come from the --color-status-* tokens in index.css.
   Keep the class names as full literal strings so Tailwind can detect them. */
export const STATUS_STYLES = {
  pending: "bg-status-pending-bg text-status-pending",
  confirmed: "bg-status-shipped-bg text-status-shipped",
  preparing: "bg-status-processing-bg text-status-processing",
  out_for_delivery: "bg-status-delivery-bg text-status-delivery",
  delivered: "bg-status-success-bg text-status-success",
  cancelled: "bg-status-danger-bg text-status-danger",
};

export const DEFAULT_STATUS_STYLE = "bg-status-neutral-bg text-status-neutral";