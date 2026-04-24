/**
 * Utility to standardize API responses using the JSend specification
 * @module utils/response
 */

/**
 * Sends a standardized success response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {Object|Array|null} data - The payload to send
 * @param {string} message - Optional success message
 */
exports.sendSuccess = (
  res,
  statusCode = 200,
  data = null,
  message = "Success",
) => {
  return res.status(statusCode).json({
    status: "success",
    message,
    data,
  });
};

/**
 * Sends a standardized fail response for bad requests (handled within controllers)
 * Note: Actual system errors are handled by your global Error Controller!
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code (usually 400-404)
 * @param {string} message - Reason for the failure
 * @param {Object} data - Optional data (e.g., validation error details)
 */
exports.sendFail = (res, statusCode = 400, message = "Fail", data = null) => {
  const payload = {
    status: "fail",
    message,
  };

  // Only attach data if it exists to keep the response clean
  if (data) payload.data = data;

  return res.status(statusCode).json(payload);
};
