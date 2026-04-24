const express = require("express");
const pinoHttp = require("pino-http");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const hpp = require("hpp");
const compression = require("compression");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const crypto = require("crypto");
const mongoose = require("mongoose");

const AppError = require("./utils/appError");
const logger = require("./utils/logger");
const globalErrorHandler = require("./controllers/errorController");
const userRouter = require("./routes/userRoutes");
const authRouter = require("./routes/authRoutes");

const app = express();

app.set("trust proxy", 1);

// --- CORS ---
const allowedOrigins = [process.env.FRONTEND_URL, "http://localhost:3000"];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options("/{*splat}", cors(corsOptions));

// --- Security ---
app.use(helmet());

// --- Request ID tracking (correlation IDs) ---
app.use((req, res, next) => {
  req.id = req.headers["x-request-id"] || crypto.randomUUID();
  res.setHeader("x-request-id", req.id);
  next();
});

// --- Logging ---
if (process.env.NODE_ENV !== "test") {
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.id,
      customLogLevel: (req, res, err) => {
        if (res.statusCode >= 500 || err) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
      },
      serializers: {
        req: (req) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res) => ({
          statusCode: res.statusCode,
        }),
      },
    }),
  );
}

// --- Rate Limiting ---
const limiter = rateLimit({
  max: 500,
  windowMs: 60 * 60 * 1000,
  message: "Too many requests from this IP, please try again in an hour!",
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", limiter);

// --- Body Parsing ---
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// --- Data Sanitization ---
app.use(mongoSanitize());

// --- Prevent HTTP Parameter Pollution ---
app.use(hpp());

// --- Compression ---
app.use(compression());

// --- Health Check ---
app.get("/health", (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus =
    { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" }[
      dbState
    ] || "unknown";

  const healthy = dbState === 1;

  res.status(healthy ? 200 : 503).json({
    status: healthy ? "healthy" : "unhealthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbStatus,
  });
});

// --- Mount Routes ---
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);

// --- 404 Handler ---
app.all("/{*splat}", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// --- Global Error Handler (MUST be last) ---
app.use(globalErrorHandler);

module.exports = app;
