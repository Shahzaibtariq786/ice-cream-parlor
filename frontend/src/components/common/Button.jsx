function Button({ children, type = "button", onClick, variant = "primary", disabled = false, className = "" }) {
  const styles =
    variant === "secondary"
      ? "bg-white text-pink-700 border border-pink-200 hover:bg-pink-50"
      : "bg-pink-600 text-white hover:bg-pink-700";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg px-4 py-2 font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;
