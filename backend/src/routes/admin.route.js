const express = require("express");
const router = express.Router();
const {getAllOrders, getSingleOrder, updateOrderStatus} = require("../controllers/admin.controller");
const { authAdmin } = require("../middlewares/auth.middleware");

router.get("/", authAdmin, getAllOrders);
router.get("/:id", authAdmin, getSingleOrder);
router.patch("/:id/status", authAdmin, updateOrderStatus);

module.exports = router;