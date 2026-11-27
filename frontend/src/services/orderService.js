import api from "./api";
export const createOrder = async (orderData) => (await api.post("/orders", orderData)).data;
export const createGuestOrder = async (orderData) => (await api.post("/orders/guest", orderData)).data;
export const trackGuestOrder = async (credentials) => (await api.post("/orders/guest/track", credentials)).data;
export const getMyOrders = async () => (await api.get("/orders")).data;
export const getMyOrderById = async (id) => (await api.get(`/orders/${id}`)).data;
export const getAdminOrders = async (params = {}) => (await api.get("/admin/orders", { params })).data;
export const getAdminOrderById = async (id) => (await api.get(`/admin/orders/${id}`)).data;
export const updateOrderStatus = async (id, status) => (await api.patch(`/admin/orders/${id}/status`, { status })).data;
