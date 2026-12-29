const express = require("express");
const router = express.Router();
const multer = require("multer");
const authMiddleware = require("../middlewares/auth.middleware");
const productController = require("../controllers/product.controller");
const upload = multer({
    storage: multer.memoryStorage()
})
router.post("/create-product", authMiddleware.authAdmin, upload.single("thumbnail"), productController.createProduct);
router.get("/categories", productController.getProductCategories);
router.get("/", productController.getAllProducts);
router.get("/:slug", productController.getSingleProduct);
router.get("/view/:id", authMiddleware.authAdmin, productController.getSingleProductById);
router.put("/:id", authMiddleware.authAdmin, upload.single("thumbnail"), productController.updateProduct);
router.delete("/:id", authMiddleware.authAdmin, productController.deleteProduct);
module.exports = router;