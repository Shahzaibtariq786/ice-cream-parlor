const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cart.controller");
const cartAuth = require("../middlewares/auth.middleware")
router.post("/merge", cartAuth.userStatus, cartController.mergeGuestCart);
router.post("/", cartAuth.userStatus, cartController.createCart);
router.get("/", cartAuth.userStatus, cartController.getCurrentCart);
router.patch("/:id", cartAuth.userStatus, cartController.updateCartItem);
router.delete("/:id", cartAuth.userStatus, cartController.removeItem);
router.delete("/", cartAuth.userStatus, cartController.deleteAllCartItems);

module.exports = router;