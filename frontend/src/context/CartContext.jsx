import { createContext, useContext } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Shared cart state and actions will be added when we implement the cart.
  return <CartContext.Provider value={null}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
