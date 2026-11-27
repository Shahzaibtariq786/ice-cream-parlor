import api from "./api";
export const getCart = async () => (await api.get("/cart")).data;
export const addToCart = async (productId, quantity = 1) => (await api.post("/cart", { productId, quantity })).data;
export const mergeCart = async (items) => (await api.post("/cart/merge", { items })).data;
export const updateCartItem = async (productId, quantity) => (await api.patch(`/cart/${productId}`, { quantity })).data;
export const removeCartItem = async (productId) => (await api.delete(`/cart/${productId}`)).data;
export const clearCart = async () => (await api.delete("/cart")).data;
