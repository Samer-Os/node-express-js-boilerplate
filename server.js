const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const validateEnv = require("./utils/validateEnv");
validateEnv();

const logger = require("./utils/logger");

process.on("uncaughtException", (err) => {
  logger.fatal({ err }, "UNCAUGHT EXCEPTION! 💥 Shutting down...");
  process.exit(1);
});

const mongoose = require("mongoose");
const app = require("./app");

const DB = process.env.DATABASE_URL;

mongoose.set("strictQuery", true);
mongoose
  .connect(DB)
  .then(() => logger.info("✅ DB connection successful!"))
  .catch((err) => {
    logger.fatal({ err }, "❌ DB connection error");
    process.exit(1);
  });

const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  logger.info(`🚀 App running on port ${port} in ${process.env.NODE_ENV} mode`);
});

process.on("unhandledRejection", (err) => {
  logger.fatal({ err }, "UNHANDLED REJECTION! 💥 Shutting down...");
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(1);
  });
});

process.on("SIGTERM", () => {
  logger.info("👋 SIGTERM RECEIVED. Shutting down gracefully");
  server.close(async () => {
    await mongoose.connection.close();
    logger.info("💥 Process terminated!");
  });
});

module.exports = { server };
