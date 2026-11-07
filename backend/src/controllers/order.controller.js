
const cartModel = require("../models/cart.model");
const productModel = require("../models/product.model");
const orderModel = require("../models/order.model");
const getNextOrderNumber = require("../utils/getNextOrderNumber");

const createOrder = async (req, res) => {
  try {
    // STEP 1: Get checkout form details
    const { orderPlacer, recipient } = req.body;

    if (!orderPlacer || !recipient) {
      return res.status(400).json({
        message: "Order placer and recipient details are required",
      });
    }

    // STEP 2: Find the logged-in user's cart
    const cart = await cartModel
      .findOne({ user: req.user.id })
      .populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    // STEP 3: Validate products and calculate item subtotals
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;

      // A populated product can be null if it was deleted
      if (!product) {
        return res.status(400).json({
          message: "A product in your cart no longer exists",
        });
      }

      const quantity = item.quantity;

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: "Invalid product quantity in cart",
        });
      }

      // Read price from the database, not the frontend
      const price = product.price;
      const itemSubtotal = price * quantity;

      orderItems.push({
        product: product._id,
        title: product.title,
        price,
        quantity,
        subtotal: itemSubtotal,
      });
    }

   // STEP 4: Calculate the bill
const subtotal = orderItems.reduce(
  (total, item) => total + item.subtotal,
  0
);

const deliveryFee = 0;
const totalAmount = subtotal + deliveryFee;

// Generate the next sequential order number
const orderNumber = await getNextOrderNumber();

// STEP 5: Create the complete order document
const order = await orderModel.create({
  orderNumber,
  user: req.user.id,
  items: orderItems,
  orderPlacer,
  recipient,
  subtotal,
  deliveryFee,
  totalAmount,
});

    // STEP 6: Clear the cart only after the order is saved
    cart.items = [];
    await cart.save();

    // STEP 7: Send the response
    return res.status(201).json({
      message: "Order placed successfully",
      order,
    });

  } catch (error) {
    console.error("Create order error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid order data",
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid data provided",
      });
    }

    return res.status(500).json({
      message: "Failed to create order",
    });
  }
};
const getAllOrders = async (req, res)=>{
  try{
  const allOrders = await orderModel.find({user: req.user.id}).populate();
  if(!allOrders){
    return res.status(404).json({
      message: "No orders found."
    })
  }
  return res.status(200).json({
    message: "Orders fetched successfully",
    allOrders
  })
  }catch(error){
    console.log(error);
    return res.status(400).json({
      message: `Server error: ${error}`
    })
  }
}
const getSingleOrder = async (req, res)=>{
  try{
const {id: orderId} = req.params;
    if(!orderId) {
      return res.status(400).json({
        message: "Order ID Required",
      });
    }

  const currentOrder = await orderModel
       .findOne({_id: orderId, user: req.user.id })
 if(!currentOrder){
  return res.status(404).json({
    message: "Order not found"
  })
 }

 return res.status(200).json({
  message: "Order fetched successfully",
  currentOrder
 })

  } catch(error){
    console.log(error);
    return res.status(500).json({
      message: "Failed to fetch order"
    })
  }    
}
module.exports = { createOrder, getAllOrders, getSingleOrder };
