const express = require("express");
const authController = require("../controllers/authController");
const validate = require("../middlewares/validate");
const {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require("../validations/authValidation");

const router = express.Router();

// Public Routes
router.post("/signup", validate(signupSchema), authController.signup);
router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh", authController.refreshAuthToken);
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);
router.patch(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  authController.resetPassword,
);

// Authenticated Routes
router.use(authController.protect);

router.post("/logout", authController.logout);
router.patch(
  "/change-password",
  validate(changePasswordSchema),
  authController.changePassword,
);

module.exports = router;
