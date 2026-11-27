const express = require("express");
const router = express.Router();
const userAuth = require("../middlewares/auth.middleware");
const orderController = require("../controllers/order.controller");

router.post("/guest", userAuth.optionalUserStatus, orderController.createGuestOrder);
router.post("/guest/track", orderController.trackGuestOrder);
router.post("/", userAuth.userStatus, orderController.createOrder);
router.get("/", userAuth.userStatus, orderController.getAllOrders);
router.get("/:id", userAuth.userStatus, orderController.getSingleOrder);

module.exports = router;
