const AppError = require("../utils/appError");

/**
 * Middleware to validate request data against a Zod schema
 * @param {import('zod').AnyZodObject} schema
 */
const validate = (schema) => (req, res, next) => {
  try {
    // We parse everything: Body, Query, and Params
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    next();
  } catch (err) {
    // We don't send the response here.
    // We pass the Zod error to your global errorController!
    next(err);
  }
};

module.exports = validate;
