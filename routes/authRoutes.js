const express = require("express");
const authController = require("../controllers/authController");
const validate = require("../middlewares/validate");
const { signupSchema, loginSchema } = require("../validations/authValidation");

const router = express.Router();

// Public Routes
router.post("/signup", validate(signupSchema), authController.signup);
router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh", authController.refreshAuthToken);

// Authenticated Routes (But still auth-related)
router.post("/logout", authController.protect, authController.logout);

// Standard Boilerplate Password Management (To be built out)
// router.post("/forgot-password", authController.forgotPassword);
// router.patch("/reset-password/:token", authController.resetPassword);

module.exports = router;
