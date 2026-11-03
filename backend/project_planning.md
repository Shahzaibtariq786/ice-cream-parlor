/api
│
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   └── GET  /me
│
├── /products
│   ├── GET    /
│   ├── GET    /:id
│   ├── POST   /create-product       ← admin
│   ├── PUT    /:id                 ← admin
│   └── DELETE /:id                 ← admin
│
├── /cart
│   ├── GET    /
│   ├── POST   /
│   ├── PATCH  /:productId
│   ├── DELETE /:productId
│   └── DELETE /
│
└── /orders
    ├── POST /                     ← customer
    ├── GET  /                     ← customer's orders
    ├── GET  /:id                  ← customer's order
    └── PATCH /:id/status          ← admin







Hi, I have created the following parts of the store:

├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   └── GET  /me
│
├── /products
│   ├── GET    /
│   ├── GET    /:id
│   ├── POST   /create-product       ← admin
│   ├── PUT    /:id                 ← admin
│   └── DELETE /:id                 ← admin

I have also created the auth.middleware.js:

const jwt = require("jsonwebtoken");

async function authAdmin(req, res, next) {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "You don't have access to create a product. Unauthorized",
      });
    }
    req.user = decoded;
    next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: `Unauthorized: ${error}` });
  }
}

const userStatus = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Not authenticated",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};


module.exports = {authAdmin, userStatus}

I have also added the auth for the required  APIs that have been created.

Now, I the cart and order part is left to build in the backend. 
Can you please tell me how we can create these parts?
I think we can create the cart part purely on frontend. Like we can use forms on the cart page.
Finalize the cart details from the client. Then save that data in local storage and then move to the checkout page. On the checkout page we can use forms to finalize  the information and then when user
finally places the order in the checkout. We can save those details in the database. 
Can you please tell me if I am on the right track? Is this the efficent way to create these things?  Or is there any other way? Is my approach right? 

├── /cart
│   ├── GET    /
│   ├── POST   /
│   ├── PATCH  /:productId
│   ├── DELETE /:productId
│   └── DELETE /
│
└── /orders
    ├── POST /                     ← customer
    ├── GET  /                     ← customer's orders
    ├── GET  /:id                  ← customer's order
    └── PATCH /:id/status          ← admin





<!-- 1. Cart Model
       ↓
2. POST /api/cart       ← Add to cart
       ↓
3. GET /api/cart        ← View cart
       ↓
4. PATCH /api/cart/:id  ← Change quantity
       ↓
5. DELETE /api/cart/:id ← Remove item
       ↓
6. DELETE /api/cart     ← Clear cart
       ↓
7. Order Model
       ↓
8. POST /api/orders     ← Create order from cart
       ↓
9. GET /api/orders      ← My orders
       ↓
10. GET /api/orders/:id
       ↓
11. Admin order status -->


Final Architecture:

backend/
│
├── models/
│   ├── user.model.js
│   ├── product.model.js
│   ├── cart.model.js
│   └── order.model.js
│
├── controllers/
│   ├── auth.controller.js
│   ├── product.controller.js
│   ├── cart.controller.js
│   └── order.controller.js
│
├── routes/
│   ├── auth.routes.js
│   ├── product.routes.js
│   ├── cart.routes.js
│   └── order.routes.js
│
├── middleware/
│   └── auth.middleware.js
│
└── server.js



Here is my auth.middleware.js logic for finding the userStatus:

const userStatus = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Not authenticated",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};


Here is the code of my cartController:

const userModel = require("../models/users.model");
const productModel = require("../models/product.model");
const cartModel = require("../models/cart.model");

const createCart = async (req, res)=>{
 try{
   const {productId, quantity} = req.body;
   const user = await userModel
      .findById(req.user.id)
      .select("-password");
   const currentProduct = await productModel.findById(productId);
   if(!product){
      return res.status(404).json({
         message: "Product does not exist"
      })
   }
   const isCartAlreadyExist = await cartModel.findOne({
      $or: [{user}]
   })
   if(isCartAlreadyExist){
      const existingItem = isCartAlreadyExist.items.product;
      if(existingItem.id === product.id){
         const cart = await cartModel.findByIdAndUpdate(isCartAlreadyExist.items., req.body, {
      new: true,
      runValidators: true,
    });

      }
   }
      
 }catch(error){
    console.log(error)
    return res.status(401).json({
        message: `Something went wrong. ${error}`
    })
 }
}


Here is the cart.route.js code:
const express = require("express");
const router = express.Router();

router.post("/");

module.exports = router;