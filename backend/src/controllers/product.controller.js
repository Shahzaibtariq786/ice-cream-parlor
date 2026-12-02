
const productModel = require("../models/product.model");
const { uploadProductImage } = require("../services/storage.service");

async function createProduct(req, res) {
  try {
    const { title, description, price, category, slug } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        message: "Product thumbnail is required",
      });
    }

    const result = await uploadProductImage(
      file.buffer.toString("base64")
    );

    const product = await productModel.create({
      thumbnail: result.url,
      title,
      description,
      price,
      slug,
      category,
      admin: req.user.id,
    });

    return res.status(201).json({
      message: "Product created successfully.",
      product: {
        id: product._id,
        thumbnail: product.thumbnail,
        title: product.title,
        slug: product.slug,
        description: product.description,
        price: product.price,
        category: product.category,
        admin: product.admin,
      },
    });
  } catch (error) {
    console.error("Create product error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A product with this slug already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}


async function getAllProducts(req, res) {
  try {
      let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;
    let skip = (page - 1) * limit;
    const allProducts = await productModel.find().sort({createdAt: -1}).skip(skip).limit(limit);
  
    // allProducts =  allProducts.skip(skip).limit(limit)
    const total = await productModel.countDocuments();
  
    return res.status(200).json({
      message: "Products fetched successfully",
      allProducts,
      total,
      totalPages: Math.ceil(total/limit),
    });
  } catch (error) {
    console.error("Get all products error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}


const getSingleProduct = async (req, res) => {
  try {
    const { slug } = req.params;

    const product = await productModel.findOne({ slug });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      product,
    });
  } catch (error) {
    console.error("Get single product error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productModel.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const { title, description, price, category, slug } = req.body;

    // Update only the fields supplied by the admin
    if (title !== undefined) product.title = title;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;

    // Change the slug only when the admin explicitly supplies it
    if (slug !== undefined) {
      product.slug = slug;
    }

    // Save runs the schema's pre("validate") middleware
    const updatedProduct = await product.save();

    return res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Update product error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A product with this slug already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      message: "Server error",
    });
  }
};


const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedProduct = await productModel.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product deleted successfully",
      product: deletedProduct,
    });
  } catch (error) {
    console.error("Delete product error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      message: "Server error",
    });
  }
};


module.exports = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
