
const productModel = require("../models/product.model");
const { uploadProductImage, deleteProductImage } = require("../services/storage.service");

async function createProduct(req, res) {
  try {
    const { title, description, price, category, slug } = req.body;
    const file = req.file;

    // if (!file) {
    //   return res.status(400).json({
    //     message: "Product thumbnail is required",
    //   });
    // }

    const result = await uploadProductImage(
      file.buffer.toString("base64")
    );
    console.log("File is: ", file)
    console.log("Result is: ", result);

    const product = await productModel.create({
      thumbnail: result.url,
      thumbnailFileId: result.fileId,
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
        thumbnailFileId: product.thumbnailFileId,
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




/* =====================================================================
   Backward compatible: with no filter params it behaves exactly as before
   (newest first, page + limit, same response keys). The public products
   page keeps working unchanged.
   ===================================================================== */

// Only these sort values are accepted (never pass raw user input to .sort())
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  title_asc: { title: 1 },
  title_desc: { title: -1 },
};

// So a search like "c++" or "(" is treated as plain text, not as a regex
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getAllProducts(req, res) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Number.parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    /* ---- Filters (all optional) ---- */
    const filter = {};

    // ?title=choc  -> partial, case-insensitive match
    const title = String(req.query.title || "").trim();
    if (title) {
      filter.title = { $regex: escapeRegex(title), $options: "i" };
    }

    // ?category=Cakes  -> exact match
    const category = String(req.query.category || "").trim();
    if (category) {
      filter.category = category;
    }

    // ?minPrice=100&maxPrice=500  -> range (either one can be used alone)
    const minPrice = Number.parseFloat(req.query.minPrice);
    const maxPrice = Number.parseFloat(req.query.maxPrice);
    if (Number.isFinite(minPrice) || Number.isFinite(maxPrice)) {
      filter.price = {};
      if (Number.isFinite(minPrice)) filter.price.$gte = minPrice;
      if (Number.isFinite(maxPrice)) filter.price.$lte = maxPrice;
    }

    // ?status=active | inactive
    if (req.query.status === "active") filter.isActive = true;
    if (req.query.status === "inactive") filter.isActive = false;

    /* ---- Sorting ---- */
    const sortKey = SORT_OPTIONS[req.query.sort] ? req.query.sort : "newest";
    // _id as a tie-breaker keeps pages stable when many products share a price/title
    const sortOrder = { ...SORT_OPTIONS[sortKey], _id: -1 };

    let query = productModel
      .find(filter)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit);

    // Title sorting ignores upper/lower case (so "apple" is not after "Zebra")
    if (sortKey.startsWith("title")) {
      query = query.collation({ locale: "en", strength: 2 });
    }

    const [allProducts, total] = await Promise.all([
      query,
      productModel.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "Products fetched successfully",
      allProducts,
      total, // number of products that match the filters
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Get all products error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

/* All distinct categories of existing products (for the admin dropdown) */
async function getProductCategories(req, res) {
  try {
    const categories = (await productModel.distinct("category"))
      .filter((category) => typeof category === "string" && category.trim() !== "")
      .sort((a, b) => a.localeCompare(b));

    return res.status(200).json({
      message: "Categories fetched successfully",
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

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


/* const updateProduct = async (req, res) => {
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
}; */


const updateProduct = async (req, res) => {
  let newImageFileId = null;

  try {
    const { id } = req.params;
    const file = req.file;

    const product = await productModel.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Keep the old image information before updating it.
    const oldImageFileId = product.thumbnailFileId;

    // Upload a new image only if the admin selected one.
    if (file) {
      const result = await uploadProductImage(
        file.buffer.toString("base64")
      );

      newImageFileId = result.fileId;

      product.thumbnail = result.url;
      product.thumbnailFileId = result.fileId;
    }

    const { title, description, price, category, slug } = req.body;

    // Update only the fields supplied by the admin.
    if (title !== undefined) product.title = title;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;

    if (slug !== undefined) {
      product.slug = slug;
    }

    // Save updated product.
    const updatedProduct = await product.save();

    // Delete the old image only after the database update succeeds.
    if (
      newImageFileId &&
      oldImageFileId &&
      newImageFileId !== oldImageFileId
    ) {
      try {
        await deleteProductImage(oldImageFileId);
        console.log("Old product image deleted successfully.");
      } catch (deleteError) {
        console.error("Old image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });

  } catch (error) {
    console.error("Update product error:", error);

    // If a new image was uploaded but the database update failed,
    // try to delete the newly uploaded image.
    
    if (newImageFileId) {
      try {
        await deleteProductImage(newImageFileId);
      } catch (deleteError) {
        console.error("New image rollback failed:", deleteError);
      }
    }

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

async function getSingleProductById(req, res){
try{
  const {id} = req.params;
  const product = await productModel.findById(id);
  if(!product){
    return res.status(404).json({
      message: "Invalid product id. Product not found"
    })
  }
   return res.status(200).json({
      message: "Product fetched successfully", 
      product
    })
}catch(err){
  return res.status(500).json({
    message: "Server error:",
    err
  })
}
}

module.exports = {
  createProduct,
  getAllProducts,
  getSingleProductById,
  getProductCategories,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
