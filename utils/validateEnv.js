/**
 * Validates that all required environment variables are set on startup.
 * Call this AFTER dotenv.config() and BEFORE app/mongoose initialization.
 */
const requiredVars = [
  "DATABASE_URL",
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "JWT_COOKIE_EXPIRES_IN",
  "NODE_ENV",
];

module.exports = () => {
  const missing = requiredVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(
      `❌ Missing required environment variables:\n${missing.map((v) => `   - ${v}`).join("\n")}`,
    );
    console.error("\nCopy .env.example to .env and fill in the values.");
    process.exit(1);
  }

  // Warn about insecure defaults
  if (
    process.env.JWT_SECRET === "your-super-secret-jwt-key-change-this-in-production" &&
    process.env.NODE_ENV === "production"
  ) {
    console.error(
      "❌ FATAL: You are using the default JWT_SECRET in production!",
    );
    process.exit(1);
  }
};
