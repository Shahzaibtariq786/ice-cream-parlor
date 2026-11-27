const crypto = require("crypto");
const cartModel = require("../models/cart.model");
const productModel = require("../models/product.model");
const orderModel = require("../models/order.model");
const getNextOrderNumber = require("../utils/getNextOrderNumber");

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

function validateCheckoutDetails(orderPlacer, recipient) {
  if (!orderPlacer || !recipient) return "Order placer and recipient details are required.";
  const requiredPlacer = ["name", "email", "phone", "address"];
  const requiredRecipient = ["name", "phone", "address"];
  if (requiredPlacer.some((key) => !String(orderPlacer[key] || "").trim())) {
    return "Name, email, phone and address are required for the person placing the order.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(orderPlacer.email).trim())) {
    return "Please provide a valid email address.";
  }
  if (requiredRecipient.some((key) => !String(recipient[key] || "").trim())) {
    return "Recipient name, phone and delivery address are required.";
  }
  return null;
}

async function buildOrderItems(cartItems) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error("Your cart is empty.");
  }
  const quantities = new Map();
  for (const item of cartItems) {
    const productId = String(item.productId || item.product || "");
    const quantity = Number(item.quantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new Error("Cart contains an invalid product or quantity.");
    }
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }
  const ids = [...quantities.keys()];
  const products = await productModel.find({ _id: { $in: ids } });
  if (products.length !== ids.length) {
    throw new Error("One or more products in your cart are no longer available.");
  }
  return products.map((product) => {
    const quantity = quantities.get(product._id.toString());
    const price = Number(product.price);
    return {
      product: product._id,
      title: product.title,
      price,
      quantity,
      subtotal: price * quantity,
    };
  });
}

async function persistOrder({ req, orderPlacer, recipient, orderItems, userId, guest }) {
  const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  const deliveryFee = 0; // Existing project policy: delivery is currently free.
  const orderNumber = await getNextOrderNumber();
  const rawTrackingToken = guest ? crypto.randomBytes(32).toString("hex") : null;

  const order = await orderModel.create({
    orderNumber,
    user: userId || null,
    ...(rawTrackingToken ? { trackingTokenHash: hashToken(rawTrackingToken) } : {}),
    items: orderItems,
    orderPlacer,
    recipient,
    subtotal,
    deliveryFee,
    totalAmount: subtotal + deliveryFee,
  });

  // Clear only the authenticated user's own DB cart, and only after save.
  if (guest && req.user?.id) {
    await cartModel.findOneAndUpdate(
      { user: req.user.id },
      { $set: { items: [] } }
    );
  }

  const safeOrder = order.toObject();
  delete safeOrder.trackingTokenHash;
  const response = { message: "Order placed successfully", order: safeOrder };
  if (rawTrackingToken) response.trackingToken = rawTrackingToken;
  return response;
}

// Registered checkout: source of truth is the authenticated MongoDB cart.
const createOrder = async (req, res) => {
  try {
    const { orderPlacer, recipient } = req.body;
    const validationError = validateCheckoutDetails(orderPlacer, recipient);
    if (validationError) return res.status(400).json({ message: validationError });

    const cart = await cartModel.findOne({ user: req.user.id });
    if (!cart?.items?.length) return res.status(400).json({ message: "Your cart is empty." });

    const orderItems = await buildOrderItems(
      cart.items.map((item) => ({ productId: item.product, quantity: item.quantity }))
    );
    const result = await persistOrder({
      req, orderPlacer, recipient, orderItems, userId: req.user.id, guest: false,
    });
    await cartModel.findOneAndUpdate({ user: req.user.id }, { $set: { items: [] } });
    return res.status(201).json(result);
  } catch (error) {
    console.error("Create registered order error:", error);
    return res.status(400).json({ message: error.message || "Failed to create order." });
  }
};

// Guest checkout accepts product IDs and quantities only. Prices are always read
// from MongoDB. It deliberately creates an order with user:null, even if logged in.
const createGuestOrder = async (req, res) => {
  try {
    const { orderPlacer, recipient, items } = req.body;
    const validationError = validateCheckoutDetails(orderPlacer, recipient);
    if (validationError) return res.status(400).json({ message: validationError });
    const orderItems = await buildOrderItems(items);
    const result = await persistOrder({
      req, orderPlacer, recipient, orderItems, userId: null, guest: true,
    });
    return res.status(201).json(result);
  } catch (error) {
    console.error("Create guest order error:", error);
    return res.status(400).json({ message: error.message || "Failed to create guest order." });
  }
};

// Both the private tracking link and manual lookup submit the same two
// credentials. Order number alone is never sufficient.
const trackGuestOrder = async (req, res) => {
  try {
    const { orderNumber, trackingToken } = req.body;
    if (!orderNumber || !trackingToken || !/^\d+$/.test(String(orderNumber))) {
      return res.status(400).json({ message: "Order number and tracking token are required." });
    }
    const order = await orderModel
      .findOne({
        orderNumber: Number(orderNumber),
        user: null,
        trackingTokenHash: hashToken(String(trackingToken)),
      })
      .select("+trackingTokenHash");

    if (!order) return res.status(404).json({ message: "We could not find an order with those tracking details." });

    const safeOrder = order.toObject();
    delete safeOrder.trackingTokenHash;
    return res.status(200).json({ message: "Order found.", order: safeOrder });
  } catch (error) {
    console.error("Guest order tracking error:", error);
    return res.status(500).json({ message: "Could not retrieve this order." });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const allOrders = await orderModel.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ message: "Orders fetched successfully", allOrders });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not fetch orders." });
  }
};

const getSingleOrder = async (req, res) => {
  try {
    const currentOrder = await orderModel.findOne({ _id: req.params.id, user: req.user.id });
    if (!currentOrder) return res.status(404).json({ message: "Order not found." });
    return res.status(200).json({ message: "Order fetched successfully", currentOrder });
  } catch (error) {
    return res.status(400).json({ message: "Invalid order ID." });
  }
};

module.exports = { createOrder, createGuestOrder, trackGuestOrder, getAllOrders, getSingleOrder };
