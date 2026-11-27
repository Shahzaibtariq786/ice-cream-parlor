import { createContext, useCallback, useContext, useEffect, useMemo, useState, useRef } from "react";
import { useAuth } from "./AuthContext";
import { getCart, addToCart, mergeCart, updateCartItem, removeCartItem, clearCart } from "../services/cartService";
import { getAllProducts } from "../services/productService";

const CartContext = createContext(null);
const STORAGE_KEY = "sweetScoopsGuestCart";

function readGuestCart() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user, authLoading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState("");
  const mergeInFlightRef = useRef(null);

  const saveGuestCart = (items) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.map(({ product, quantity }) => ({
      productId: product._id, quantity,
    }))));
  };

  const fetchCart = useCallback(async () => {
    if (authLoading) return [];
    setCartLoading(true);
    setCartError("");
    try {
      if (user) {
        const guestItems = readGuestCart();
        if (guestItems.length) {
          // React StrictMode can replay effects during development. Share one
          // in-flight merge promise so the same guest quantities are not added twice.
          if (!mergeInFlightRef.current) {
            mergeInFlightRef.current = mergeCart(guestItems)
              .then(() => {
                localStorage.removeItem(STORAGE_KEY);
              })
              .finally(() => {
                mergeInFlightRef.current = null;
              });
          }
          await mergeInFlightRef.current;
        }
        const response = await getCart();
        const items = response.cartItems?.items || [];
        setCartItems(items);
        return items;
      }
      const guestItems = readGuestCart();
      if (!guestItems.length) {
        setCartItems([]);
        return [];
      }
      const response = await getAllProducts();
      const products = Array.isArray(response) ? response : response.allProducts || [];
      const items = guestItems.map((entry) => ({
        product: products.find((product) => product._id === entry.productId) || null,
        quantity: entry.quantity,
      })).filter((entry) => entry.product);
      setCartItems(items);
      saveGuestCart(items);
      return items;
    } catch (error) {
      setCartError(error.response?.data?.message || "Could not load your cart.");
      throw error;
    } finally {
      setCartLoading(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (!authLoading) fetchCart().catch(() => {});
  }, [authLoading, fetchCart]);

  const addProductToCart = async (productId, quantity = 1) => {
    setCartError("");
    if (user) {
      const response = await addToCart(productId, quantity);
      await fetchCart();
      return response;
    }
    const response = await getAllProducts();
    const products = Array.isArray(response) ? response : response.allProducts || [];
    const product = products.find((item) => item._id === productId);
    if (!product) throw new Error("Product is no longer available.");
    const items = [...cartItems];
    const existing = items.find((item) => item.product?._id === productId);
    if (existing) existing.quantity = Math.min(50, existing.quantity + quantity);
    else items.push({ product, quantity });
    setCartItems(items);
    saveGuestCart(items);
    return { message: "Added to guest cart." };
  };

  const changeCartQuantity = async (productId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) throw new Error("Quantity must be between 1 and 50.");
    if (user) {
      await updateCartItem(productId, quantity);
      await fetchCart();
    } else {
      const items = cartItems.map((item) => item.product._id === productId ? { ...item, quantity } : item);
      setCartItems(items); saveGuestCart(items);
    }
  };

  const removeProductFromCart = async (productId) => {
    if (user) {
      await removeCartItem(productId); await fetchCart();
    } else {
      const items = cartItems.filter((item) => item.product?._id !== productId);
      setCartItems(items); saveGuestCart(items);
    }
  };

  const emptyCart = async () => {
    if (user) await clearCart();
    else localStorage.removeItem(STORAGE_KEY);
    setCartItems([]);
  };

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);
  const cartSubtotal = useMemo(() => cartItems.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0), [cartItems]);

  return (
    <CartContext.Provider value={{
      cartItems, cartCount, cartSubtotal, cartLoading, cartError, fetchCart,
      addProductToCart, changeCartQuantity, removeProductFromCart, emptyCart,
      isGuestCart: !user,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
