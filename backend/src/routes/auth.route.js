const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware")
router.post("/register", authController.createUser);
router.post("/login", authController.loginUser);
router.post("/logout", authController.logout);
router.get("/me", authMiddleware.userStatus ,authController.getCurrentUser);


module.exports = router;