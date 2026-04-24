const User = require("../models/userModel");
const factory = require("./handlerFactory");
const AppError = require("../utils/appError");
const { sendSuccess } = require("../utils/response");

// Middleware to trick the Factory into fetching the logged-in user
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

exports.updateMe = async (req, res, next) => {
  // 1) Prevent users from posting password updates here (Auth controller handles that)
  if (req.body.password || req.body.passwordConfirm) {
    return next(
      new AppError(
        "This route is not for password updates. Please use the auth routes.",
        400,
      ),
    );
  }

  // 2) Update the user document.
  // (Zod will have already stripped out restricted fields like 'role' in the route middleware)
  const updatedUser = await User.findByIdAndUpdate(req.user.id, req.body, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, updatedUser, "Profile updated successfully");
};

exports.deleteMe = async (req, res, next) => {
  // In a production system, we rarely delete records. We set them to inactive.
  await User.findByIdAndUpdate(req.user.id, { active: false });

  return sendSuccess(res, 204, null, "Account deactivated successfully");
};

// --- Standard CRUD using your Factory ---
// Search dynamically by email and role!
exports.getAllUsers = factory.getAll(User, ["email", "role"]);
exports.getUser = factory.getOne(User);
exports.createUser = factory.createOne(User);
exports.updateUser = factory.updateOne(User);
exports.deleteUser = factory.deleteOne(User);
