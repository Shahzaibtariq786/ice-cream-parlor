
const mongoose = require("mongoose");

// 1. Schema for each product inside an order
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Snapshot of the product name at purchase time
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Snapshot of the product price at purchase time
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },

    // Price multiplied by quantity
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);


// 2. Schema for the person placing the order
const orderPlacerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    whatsapp: {
      type: String,
      trim: true,
      default: "",
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },

    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);


// 3. Schema for the person receiving the order
const recipientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    whatsapp: {
      type: String,
      trim: true,
      default: "",
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);


// 4. Main Order schema
const orderSchema = new mongoose.Schema(
  {
       orderNumber: {
      type: Number,
      required: true,
      min: 1010,
      validate: {
        validator: Number.isInteger,
        message: "Order number must be a whole number",
      },
    },

    // Customer account that owns this order
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: false,
      default: null,
      index: true,
    },

    // SHA-256 hash of a guest tracking secret; never return it to clients.
    trackingTokenHash: {
      type: String,
      select: false,
      sparse: true,
    },

    // Products purchased
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain at least one product",
      },
    },

    // Checkout form details
    orderPlacer: {
      type: orderPlacerSchema,
      required: true,
    },

    recipient: {
      type: recipientSchema,
      required: true,
    },

    // Bill details
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Order progress
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index(
  { orderNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      orderNumber: { $type: "number" },
    },
  }
);

// 5. Create and export the model
const orderModel = mongoose.model("order", orderSchema);

module.exports = orderModel;
