const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { promisify } = require("util");
const User = require("../models/userModel");
const RefreshToken = require("../models/refreshTokenModel");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const sendEmail = require("../utils/email");

// --- HELPERS ---

const generateRandomTokenString = () => crypto.randomBytes(40).toString("hex");

const generateRefreshToken = async (userId, ipAddress, userAgent) => {
  const expiration = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days

  // Enforce maximum active sessions (e.g., 5 devices)
  const activeTokenCount = await RefreshToken.countDocuments({
    user: userId,
    revoked: false,
    expires: { $gt: Date.now() },
  });

  if (activeTokenCount >= 5) {
    const oldestToken = await RefreshToken.findOne({
      user: userId,
      revoked: false,
      expires: { $gt: Date.now() },
    }).sort({ createdAt: 1 });

    if (oldestToken) {
      oldestToken.revoked = true;
      await oldestToken.save();
    }
  }

  return await RefreshToken.create({
    user: userId,
    token: generateRandomTokenString(),
    expires: expiration,
    ipAddress,
    userAgent,
  });
};

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const createSendToken = async (user, statusCode, req, res) => {
  const accessToken = signToken(user._id);
  const ipAddress = req.ip;
  const userAgent = req.headers["user-agent"] || "";

  const refreshToken = await generateRefreshToken(
    user._id,
    ipAddress,
    userAgent,
  );

  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000,
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
  };

  res.cookie("jwt", accessToken, cookieOptions);
  res.cookie("refreshToken", refreshToken.token, {
    ...cookieOptions,
    expires: refreshToken.expires,
  });

  // password is already hidden by the toJSON transform on the User model

  res.status(statusCode).json({
    status: "success",
    data: {
      accessToken,
      refreshToken: refreshToken.token,
      user,
    },
  });
};

// --- CORE AUTHENTICATION ---

exports.signup = catchAsync(async (req, res, next) => {
  const newUser = await User.create({
    email: req.body.email,
    password: req.body.password,
  });

  await createSendToken(newUser, 201, req, res);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect email or password", 401));
  }

  user.lastLoginAt = Date.now();
  await user.save({ validateBeforeSave: false });

  await createSendToken(user, 200, req, res);
});

exports.logout = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.cookies;

  if (refreshToken) {
    await RefreshToken.findOneAndUpdate(
      { token: refreshToken },
      { revoked: true, revokedAt: Date.now(), ipAddress: req.ip },
    );
  }

  res.cookie("jwt", "loggedout", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.cookie("refreshToken", "loggedout", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({ status: "success" });
});

exports.refreshAuthToken = catchAsync(async (req, res, next) => {
  const tokenString = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!tokenString) return next(new AppError("Refresh token required", 401));

  const tokenDoc = await RefreshToken.findOne({ token: tokenString });

  if (!tokenDoc || tokenDoc.revoked || tokenDoc.expires < Date.now()) {
    return next(new AppError("Invalid or expired refresh token", 401));
  }

  const user = await User.findById(tokenDoc.user);
  if (!user) return next(new AppError("User not found", 401));

  // Revoke old token (rotation) to prevent reuse
  tokenDoc.revoked = true;
  await tokenDoc.save();

  await createSendToken(user, 200, req, res);
});

// --- PASSWORD MANAGEMENT ---

exports.forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new AppError("There is no user with that email address.", 404));
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  const message = `Forgot your password? Submit a request with your new password to: ${resetURL}\nIf you didn't forget your password, please ignore this email.`;

  try {
    await sendEmail({
      email: user.email,
      subject: "Your password reset token (valid for 10 minutes)",
      text: message,
    });

    res.status(200).json({
      status: "success",
      message: "Token sent to email!",
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save({ validateBeforeSave: false });

    return next(
      new AppError(
        "There was an error sending the email. Try again later.",
        500,
      ),
    );
  }
});

exports.resetPassword = catchAsync(async (req, res, next) => {
  // Hash the token from the URL to compare with the stored hash
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpiresAt: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError("Token is invalid or has expired.", 400));
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  // Revoke all existing refresh tokens for security
  await RefreshToken.updateMany(
    { user: user._id, revoked: false },
    { revoked: true, revokedAt: Date.now() },
  );

  await createSendToken(user, 200, req, res);
});

exports.changePassword = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select("+password");

  if (
    !(await user.correctPassword(req.body.currentPassword, user.password))
  ) {
    return next(new AppError("Your current password is wrong.", 401));
  }

  user.password = req.body.newPassword;
  await user.save();

  // Revoke all existing refresh tokens for security
  await RefreshToken.updateMany(
    { user: user._id, revoked: false },
    { revoked: true, revokedAt: Date.now() },
  );

  await createSendToken(user, 200, req, res);
});

// --- MIDDLEWARES ---

exports.protect = catchAsync(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) return next(new AppError("You are not logged in.", 401));

  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  const currentUser = await User.findById(decoded.id);

  if (!currentUser) return next(new AppError("User no longer exists.", 401));
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError(
        "User recently changed password! Please log in again.",
        401,
      ),
    );
  }

  req.user = currentUser;
  next();
});

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    }
    next();
  };
};
