// The look (3D border + shadow, colours, disabled state) lives in index.css:
//   primary   -> .btn
//   secondary -> .btn-outline
function Button({
  children,
  type = "button",
  onClick,
  variant = "primary",
  disabled = false,
  className = "",
}) {
  const styles = variant === "secondary" ? "btn-outline" : "btn";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;