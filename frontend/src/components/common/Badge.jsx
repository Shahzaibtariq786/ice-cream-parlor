/* Small pill label.

   variant: "neutral" | "active" | "inactive" | "accent" | "danger"
   dot: shows a small coloured dot before the text (never rely on colour alone: keep the text)

   Usage:
     <Badge variant="active" dot>Active</Badge>
     <Badge variant="inactive" dot>Inactive</Badge>                                  */
const VARIANTS = {
  neutral: "border-edge bg-surface text-body",
  active: "border-badge-active-border bg-badge-active-bg text-badge-active-text",
  inactive: "border-badge-inactive-border bg-badge-inactive-bg text-badge-inactive-text",
  accent: "border-edge bg-accent text-on-accent",
  danger: "border-edge bg-danger-bg text-on-danger",
};

function Badge({ variant = "neutral", dot = false, className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 text-label-md ${
        VARIANTS[variant] || VARIANTS.neutral
      } ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export default Badge;
