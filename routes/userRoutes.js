const express = require("express");
const userController = require("../controllers/userController");
const authController = require("../controllers/authController");
const validate = require("../middlewares/validate");
// Assuming you create a simple Zod schema for updating a profile
const { updateMeSchema } = require("../validations/userValidation");

const router = express.Router();

// 1) Protect ALL routes after this middleware
// Anyone hitting /api/v1/users must have a valid JWT
router.use(authController.protect);

// 2) User-facing routes
router.get("/me", userController.getMe, userController.getUser);
router.patch("/updateMe", validate(updateMeSchema), userController.updateMe);
router.delete("/deleteMe", userController.deleteMe);

// 3) Admin-only routes
// Lock down all the standard CRUD operations to admins only
router.use(authController.restrictTo("admin"));

router
  .route("/")
  .get(userController.getAllUsers)
  .post(userController.createUser);

router
  .route("/:id")
  .get(userController.getUser)
  .patch(userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;
