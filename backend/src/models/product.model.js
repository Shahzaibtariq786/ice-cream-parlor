const mongoose = require("mongoose");

// Convert a title or custom slug into a URL-friendly slug
const generateSlug = (value) => {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const productSchema = new mongoose.Schema(
  {
    thumbnail: {
      type: String,
      default: null,
    },
    thumbnailFileId: {
      type: String,
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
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
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Generate slug automatically before validation
productSchema.pre("validate", function () {
  if (!this.slug || !this.slug.trim()) {
    this.slug = generateSlug(this.title);
  } else {
    this.slug = generateSlug(this.slug);
  }
});

const productModel = mongoose.model("Product", productSchema);

module.exports = productModel;
