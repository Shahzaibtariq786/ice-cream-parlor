import {
  STATUS_LABELS,
  STATUS_STYLES,
  DEFAULT_STATUS_STYLE,
} from "../../constants/orderStatus";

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

export default StatusBadge;