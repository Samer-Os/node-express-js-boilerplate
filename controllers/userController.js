const User = require("../models/userModel");
const factory = require("./handlerFactory");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const { sendSuccess } = require("../utils/response");

// Middleware to trick the Factory into fetching the logged-in user
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

exports.updateMe = catchAsync(async (req, res, next) => {
  // Prevent users from posting password updates here
  if (req.body.password) {
    return next(
      new AppError(
        "This route is not for password updates. Please use /auth/change-password.",
        400,
      ),
    );
  }

  // Zod will have already stripped out restricted fields like 'role' in the route middleware
  const updatedUser = await User.findByIdAndUpdate(req.user.id, req.body, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, updatedUser, "Profile updated successfully");
});

exports.deleteMe = catchAsync(async (req, res, next) => {
  // Soft-delete: set active to false instead of removing the record
  await User.findByIdAndUpdate(req.user.id, { active: false });

  return sendSuccess(res, 204, null, "Account deactivated successfully");
});

// --- Standard CRUD using the Factory ---
exports.getAllUsers = factory.getAll(User, ["email", "role"]);
exports.getUser = factory.getOne(User);
exports.createUser = factory.createOne(User);
exports.updateUser = factory.updateOne(User);
exports.deleteUser = factory.deleteOne(User);
