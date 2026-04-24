const { z } = require("zod");

exports.updateMeSchema = z.object({
  body: z
    .object({
      email: z.string().email("Invalid email address").optional(),
      name: z
        .string()
        .min(1, "Name cannot be empty")
        .max(100, "Name is too long")
        .optional(),
    })
    .strict("Additional properties are not allowed"),
});
