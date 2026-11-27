const productModel = require("../models/product.model");
const cartModel = require("../models/cart.model");

const createCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // 1. Validate the request
    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    // 2. Find the product
    const currentProduct = await productModel.findById(productId);

    if (!currentProduct) {
      return res.status(404).json({
        message: "Product does not exist",
      });
    }

    // 3. Find the logged-in user's cart
    let cart = await cartModel.findOne({
      user: req.user.id,
    });

    // 4. If the cart does not exist, create it
    if (!cart) {
      cart = await cartModel.create({
        user: req.user.id,
        items: [
          {
            product: currentProduct._id,
            quantity,
          },
        ],
      });

      return res.status(201).json({
        message: "Cart created and product added successfully",
        cart,
      });
    }

    // 5. If the cart exists, look for the product
    const existingItem = cart.items.find(
      (item) => item.product.toString() === currentProduct._id.toString(),
    );

    if (existingItem) {
      // 6. Product already exists: increase quantity
      existingItem.quantity += quantity;
    } else {
      // 7. Product is new: add it to the cart
      cart.items.push({
        product: currentProduct._id,
        quantity,
      });
    }

    // 8. Save the updated cart
    await cart.save();

    // 9. Return the cart
    return res.status(200).json({
      message: "Product added to cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Create cart error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getCurrentCart = async (req, res) =>{
  try{
    let cartItems = await cartModel.findOne({
      user: req.user.id,
    }).populate("items.product");;
    return res.status(200).json({
      message: "Cart Fetched Successfully",
      cartItems
    })
  }catch(error){
    console.log(error)
    return res.status(404).json({
      message: "Invalid URL or Resource does not exist",
    })
  }
}


const updateCartItem = async (req, res) => {
   // 1. Get the product ID from the URL
    const { id: productId } = req.params;

    // 2. Get the new quantity from the request body
    const { quantity } = req.body;

    // 3. Validate the product ID
    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }
  try {

    // 4. Validate the quantity
    if (
      quantity === undefined ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    // 5. Find the logged-in user's cart and update
    // only the matching product inside the items array
    const updatedCart = await cartModel.findOneAndUpdate(
      {
        user: req.user.id,
        "items.product": productId,
      },
      {
        $set: {
          "items.$.quantity": quantity,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("items.product");

    // 6. Check whether the cart and product were found
    if (!updatedCart) {
      return res.status(404).json({
        message: "Cart or product not found in your cart",
      });
    }

    // 7. Return the updated cart
    return res.status(200).json({
      message: "Quantity updated successfully",
      cart: updatedCart,
    });

  } catch (error) {
    console.error("Update cart item error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


const removeItem = async (req, res) => {
  try {
    const { id: productId } = req.params;

    // Find the logged-in user's cart
    const cart = await cartModel.findOne({
      user: req.user.id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    // Check whether the product exists in the cart
    const itemExists = cart.items.some(
      (item) => item.product.toString() === productId
    );

    if (!itemExists) {
      return res.status(404).json({
        message: "Product not found in the cart",
      });
    }

    // Remove only the matching product from the items array and returns all other products
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    // Save the updated cart
    await cart.save();

    return res.status(200).json({
      message: "Product removed successfully",
      cart,
    });
  } catch (error) {
    console.error("Remove cart item error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

const deleteAllCartItems = async (req, res)=>{
  try{
  const deleteCart = await cartModel.findOneAndDelete({
    user: req.user.id,
  })
  if(!deleteCart){
    return res.status(404).json({
      message: "User cart does not exist. Please add a product"
    })
  }
  return res.status(200).json({
      message: "Cart Deleted Successfully"
    })
  }catch(error){
    console.log(error);
    return res.status(500).json({
      message: "Server error"
    })
  }
}



const mergeGuestCart = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: "Cart items must be an array." });
    }

    // Validate every entry and confirm every product exists before mutating.
    const merged = new Map();
    for (const item of items) {
      const productId = String(item.productId || "");
      const quantity = Number(item.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        return res.status(400).json({ message: "Guest cart contains an invalid item." });
      }
      merged.set(productId, (merged.get(productId) || 0) + quantity);
    }
    for (const [id, quantity] of merged) {
      if (quantity > 50) return res.status(400).json({ message: "A product quantity cannot exceed 50." });
      const exists = await productModel.exists({ _id: id });
      if (!exists) return res.status(400).json({ message: "A product in your guest cart is no longer available." });
    }

    let cart = await cartModel.findOne({ user: req.user.id });
    if (!cart) cart = await cartModel.create({ user: req.user.id, items: [] });

    for (const [id, quantity] of merged) {
      const existing = cart.items.find((entry) => entry.product.toString() === id);
      if (existing) existing.quantity = Math.min(50, existing.quantity + quantity);
      else cart.items.push({ product: id, quantity });
    }
    await cart.save();
    await cart.populate("items.product");
    return res.status(200).json({ message: "Guest cart merged successfully.", cart });
  } catch (error) {
    console.error("Merge guest cart error:", error);
    return res.status(400).json({ message: "Could not merge your guest cart." });
  }
};

module.exports = {
  createCart,
  mergeGuestCart,
  getCurrentCart,
  updateCartItem,
  removeItem,
  deleteAllCartItems
};

