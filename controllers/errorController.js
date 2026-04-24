const AppError = require("../utils/appError");
const logger = require("../utils/logger");

const handleCastErrorDB = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateFieldsDB = (err) => {
  const key = Object.keys(err.keyValue || err.errorResponse?.keyValue || {})[0];
  return new AppError(
    `Duplicate field value for: ${key}. Please use another value!`,
    400,
  );
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  return new AppError(`Invalid input data. ${errors.join(". ")}`, 400);
};

const handleZodError = (err) => {
  const errors = err.issues.map((e) => `${e.path.join(".")}: ${e.message}`);
  return new AppError(`Validation failed. ${errors.join(". ")}`, 400);
};

const handleJWTError = () =>
  new AppError("Invalid token. Please log in again.", 401);
const handleJWTExpiredError = () =>
  new AppError("Your token has expired. Please log in again.", 401);
const handlePayloadTooLargeError = () =>
  new AppError("The payload is too large. Please reduce the size.", 413);

const sendErrorDevelopment = (err, req, res) => {
  if (req.log) req.log.error(err);
  else logger.error(err, "ERROR 💥");

  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProduction = (err, req, res) => {
  if (req.log) req.log.error(err);
  else logger.error(err, "ERROR 💥");

  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    res.status(500).json({
      status: "error",
      message: "Something went wrong!",
    });
  }
};

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDevelopment(err, req, res);
  } else {
    let error = Object.create(
      Object.getPrototypeOf(err),
      Object.getOwnPropertyDescriptors(err),
    );
    error.message = err.message;

    if (error.name === "CastError") error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === "ValidationError")
      error = handleValidationErrorDB(error);
    if (error.name === "ZodError") error = handleZodError(error);
    if (error.name === "JsonWebTokenError") error = handleJWTError();
    if (error.name === "TokenExpiredError") error = handleJWTExpiredError();
    if (error.type === "entity.too.large" || error.status === 413)
      error = handlePayloadTooLargeError();

    sendErrorProduction(error, req, res);
  }
};
