import { burstSprinkles } from "../../utils/sprinkles";

/* The look (border, thick bottom edge, colours, hover/press, disabled state)
   lives in index.css:
     primary   -> .btn
     secondary -> .btn-outline
     danger    -> .btn-danger
     icon      -> .btn-icon  (square, for an icon only: add aria-label)

   Usage:
     <Button onClick={save}>Save</Button>
     <Button variant="secondary">Cancel</Button>
     <Button variant="danger" aria-label="Delete"><TrashIcon /></Button>
     <Button sprinkles onClick={addToCart}>Add to cart</Button>   // party-popper burst on click
*/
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
  sprinkles = false,
  className = "",
  ...props
}) {
  const styles = VARIANTS[variant] || VARIANTS.primary;

  const handleClick = (event) => {
    const element = event.currentTarget; // read before the handler returns
    onClick?.(event);
    if (sprinkles && !disabled) burstSprinkles(element);
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      className={`${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;