/* The look (3D border + shadow, colours, disabled state) lives in index.css:
     primary   -> .btn
     secondary -> .btn-outline
     danger    -> .btn-danger
     icon      -> .btn-icon  (square, for an icon only: add aria-label)

   Usage:
     <Button onClick={save}>Save</Button>
     <Button variant="secondary">Cancel</Button>
     <Button variant="danger" aria-label="Delete"><TrashIcon /></Button>             */
const VARIANTS = {
  primary: "btn",
  secondary: "btn-outline",
  danger: "btn-danger",
  icon: "btn-icon",
};

function Button({
  children,
  type = "button",
  onClick,
  variant = "primary",
  disabled = false,
  className = "",
  ...props
}) {
  const styles = VARIANTS[variant] || VARIANTS.primary;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;