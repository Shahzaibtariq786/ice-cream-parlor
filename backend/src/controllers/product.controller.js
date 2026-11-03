const productModel = require("../models/product.model");
const { uploadProductImage } = require("../services/storage.service");

async function createProduct(req, res) {
  const { title, description, price, category } = req.body;
  const file = req.file;
  const result = await uploadProductImage(file.buffer.toString("base64"));
  const product = await productModel.create({
    thumbnail: result.url,
    title,
    description,
    price,
    category,
    admin: req.user.id,
  });
 return res.status(201).json({
    message: "Product created successfully.",
    product: {
      id: product._id,
      thumbnail: product.thumbnail,
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      admin: product.admin,
    },
  });
}

async function getAllProducts(req, res) {
  const allProducts = await productModel.find();
  return res.status(200).json({
    message: "Products fetched successfully",
    allProducts,
  });
}
const getSingleProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productModel.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      product,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedProduct = await productModel.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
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
    res.status(200).json({
      message: "Product deleted successfully",
      product: deletedProduct,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct
};
