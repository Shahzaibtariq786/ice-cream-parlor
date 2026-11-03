const mongoose = require("mongoose");
const productSchema = new mongoose.Schema(
  {
    thumbnail:{
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },admin:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    }
  },
  {
    timestamps: true,
  }
);

const productModel = mongoose.model("Product", productSchema);

module.exports = productModel;