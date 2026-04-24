const { z } = require("zod");

exports.updateMeSchema = z.object({
  body: z
    .object({
      email: z.string().email("Invalid email address").optional(),
      avatar: z.string().optional(),
      name: z.string().optional(),
    })
    .strict("Additional properties are not allowed"),
});
