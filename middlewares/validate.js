/**
 * Middleware to validate request data against a Zod schema.
 * Replaces req.body/query/params with Zod's sanitized output
 * so that extra/unknown fields are stripped before reaching controllers.
 * @param {import('zod').AnyZodObject} schema
 */
const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    // Replace with sanitized data — extra fields are now truly gone
    if (parsed.body) req.body = parsed.body;
    if (parsed.query) req.query = parsed.query;
    if (parsed.params) req.params = parsed.params;

    next();
  } catch (err) {
    // Pass the Zod error to the global errorController
    next(err);
  }
};

module.exports = validate;
