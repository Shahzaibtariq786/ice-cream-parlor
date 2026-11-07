
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../services/cartService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, authLoading } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState("");

  // Fetch the current user's cart
  const fetchCart = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      setCartLoading(false);
      return [];
    }

    setCartLoading(true);
    setCartError("");

    try {
      const response = await getCart();

      // Backend returns { message, cartItems }
      const items = response.cartItems?.items || [];

      setCartItems(items);
      return items;
    } catch (error) {
      setCartItems([]);
      setCartError(
        error.response?.data?.message || "Could not load your cart."
      );

      return [];
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  // Fetch cart when authentication is ready
  useEffect(() => {
    if (authLoading) return;

    fetchCart();
  }, [authLoading, fetchCart]);

  // Add a product to the cart
  const addProductToCart = async (productId, quantity = 1) => {
    setCartError("");

    try {
      const response = await addToCart(productId, quantity);

      // Backend returns { message, cart }
      setCartItems(response.cart?.items || []);

      return response;
    } catch (error) {
      setCartError(
        error.response?.data?.message || "Could not add product to cart."
      );

      throw error;
    }
  };

  // Update a product's quantity
  const changeCartQuantity = async (productId, quantity) => {
    setCartError("");

    try {
      const response = await updateCartItem(productId, quantity);

      setCartItems(response.cart?.items || []);

      return response;
    } catch (error) {
      setCartError(
        error.response?.data?.message || "Could not update cart quantity."
      );

      throw error;
    }
  };

  // Remove one product from the cart
  const removeProductFromCart = async (productId) => {
    setCartError("");

    try {
      const response = await removeCartItem(productId);

      setCartItems(response.cart?.items || []);

      return response;
    } catch (error) {
      setCartError(
        error.response?.data?.message || "Could not remove product from cart."
      );

      throw error;
    }
  };

  // Clear the entire cart
  const emptyCart = async () => {
    setCartError("");

    try {
      const response = await clearCart();

      setCartItems([]);

      return response;
    } catch (error) {
      setCartError(
        error.response?.data?.message || "Could not clear your cart."
      );

      throw error;
    }
  };

  // Calculate total product quantity
  const cartCount = useMemo(() => {
    return cartItems.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }, [cartItems]);

  // Calculate subtotal using populated product prices
  const cartSubtotal = useMemo(() => {
    return cartItems.reduce((total, item) => {
      const price = Number(item.product?.price || 0);
      return total + price * item.quantity;
    }, 0);
  }, [cartItems]);

  const value = {
    cartItems,
    cartCount,
    cartSubtotal,
    cartLoading,
    cartError,
    fetchCart,
    addProductToCart,
    changeCartQuantity,
    removeProductFromCart,
    emptyCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
