const pino = require("pino");

/**
 * Centralized Pino logger instance.
 * Use this instead of console.log throughout the application.
 *
 * - In development: pretty-prints with colors
 * - In production: structured JSON logs (ideal for log aggregators)
 * - Sensitive fields are automatically redacted
 */
const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  ...(process.env.NODE_ENV === "development" && {
    transport: {
      target: "pino/file",
      options: { destination: 1 }, // stdout
    },
  }),
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
    ],
    censor: "[REDACTED]",
  },
});

module.exports = logger;
