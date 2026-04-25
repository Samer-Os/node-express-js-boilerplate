# 🚀 Enterprise-Grade Node.js & Express Boilerplate

A world-class, production-ready backend architecture built with Express 5, MongoDB, Zod, and Argon2.

Clone, configure, and start building your API in minutes — not hours.

## Features

### 🔐 Authentication & Security

- **Argon2** password hashing (winner of the Password Hashing Competition)
- **JWT** access tokens (short-lived) + **Refresh token rotation** (long-lived, stored in DB)
- **Session limiting** — max 5 active devices per user, oldest auto-revoked
- **Complete auth flows** — Signup, Login, Logout, Forgot Password, Reset Password, Change Password
- **Role-based access control** (RBAC) with `restrictTo()` middleware
- **Helmet** — Secure HTTP headers
- **CORS** — Configurable allowed origins with credentials support
- **Rate limiting** — 500 requests/hour per IP
- **NoSQL injection protection** via `express-mongo-sanitize`
- **HTTP Parameter Pollution** protection via `hpp`
- **Soft-delete** — Users are deactivated, never hard-deleted

### 🛠 Developer Experience

- **Express 5** — Native async error handling
- **Zod** validation — Type-safe schema validation with auto-sanitization
- **Pino** structured logging — Fast JSON logs with automatic sensitive field redaction
- **Biome** — Blazing fast linting and formatting (replaces ESLint + Prettier)
- **Nodemon** — Hot-reload in development
- **`catchAsync`** wrapper — Safety net for async route handlers
- **Environment validation** — Fail-fast on missing required env vars at startup

### 🏗 Architecture

- **Factory pattern** — DRY CRUD operations (`getAll`, `getOne`, `createOne`, `updateOne`, `deleteOne`)
- **QueryHelper** — Advanced filtering, search, sorting, field selection, and pagination
- **Standardized responses** — JSend-compliant `sendSuccess`/`sendFail` helpers
- **Global error handler** — Catches Mongoose, Zod, JWT, and operational errors with proper formatting
- **Request ID tracking** — Correlation IDs for distributed tracing

### 🚀 Production Ready

- **Health check** endpoint — `GET /health` with DB status
- **Graceful shutdown** — Handles `SIGTERM`, `unhandledRejection`, `uncaughtException`
- **Compression** — Gzip response compression
- **TTL indexes** — Expired refresh tokens auto-cleaned by MongoDB

---

## Quick Start

### Prerequisites

- **Node.js** >= 18
- **MongoDB** (local or cloud like [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone & Install

```bash
git clone https://github.com/your-username/express-mongodb-starter.git
cd express-mongodb-starter
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

| Variable                | Description               | Default                                         |
| ----------------------- | ------------------------- | ----------------------------------------------- |
| `PORT`                  | Server port               | `5000`                                          |
| `DATABASE_URL`          | MongoDB connection string | `mongodb://localhost:27017/express-boilerplate` |
| `JWT_SECRET`            | Secret for signing JWTs   | _(change this!)_                                |
| `JWT_EXPIRES_IN`        | Access token expiration   | `1d`                                            |
| `JWT_COOKIE_EXPIRES_IN` | Cookie expiration in days | `1`                                             |
| `FRONTEND_URL`          | CORS allowed origin       | `http://localhost:3000`                         |
| `NODE_ENV`              | Environment               | `development`                                   |
| `LOG_LEVEL`             | Pino log level            | `debug`                                         |
| `EMAIL_HOST`            | SMTP host                 | Mailtrap sandbox                                |
| `EMAIL_PORT`            | SMTP port                 | `2525`                                          |
| `EMAIL_USERNAME`        | SMTP username             | —                                               |
| `EMAIL_PASSWORD`        | SMTP password             | —                                               |
| `EMAIL_FROM`            | Sender email              | `noreply@yourapp.com`                           |

### 3. Start Development Server

```bash
npm run dev
```

---

## API Endpoints

### Authentication

| Method  | Endpoint                             | Auth | Description                        |
| ------- | ------------------------------------ | ---- | ---------------------------------- |
| `POST`  | `/api/v1/auth/signup`                | ❌   | Register a new user                |
| `POST`  | `/api/v1/auth/login`                 | ❌   | Login with email & password        |
| `POST`  | `/api/v1/auth/refresh`               | ❌   | Refresh access token               |
| `POST`  | `/api/v1/auth/forgot-password`       | ❌   | Send password reset email          |
| `PATCH` | `/api/v1/auth/reset-password/:token` | ❌   | Reset password with token          |
| `POST`  | `/api/v1/auth/logout`                | ✅   | Logout (revokes refresh token)     |
| `PATCH` | `/api/v1/auth/change-password`       | ✅   | Change password (requires current) |

### Users

| Method   | Endpoint                 | Auth     | Description                                    |
| -------- | ------------------------ | -------- | ---------------------------------------------- |
| `GET`    | `/api/v1/users/me`       | ✅ User  | Get current user profile                       |
| `PATCH`  | `/api/v1/users/updateMe` | ✅ User  | Update current user profile                    |
| `DELETE` | `/api/v1/users/deleteMe` | ✅ User  | Deactivate current user                        |
| `GET`    | `/api/v1/users`          | ✅ Admin | List all users (with search/filter/pagination) |
| `POST`   | `/api/v1/users`          | ✅ Admin | Create a user                                  |
| `GET`    | `/api/v1/users/:id`      | ✅ Admin | Get a user by ID                               |
| `PATCH`  | `/api/v1/users/:id`      | ✅ Admin | Update a user by ID                            |
| `DELETE` | `/api/v1/users/:id`      | ✅ Admin | Delete a user by ID                            |

### System

| Method | Endpoint  | Auth | Description                 |
| ------ | --------- | ---- | --------------------------- |
| `GET`  | `/health` | ❌   | Health check with DB status |

### Query Parameters (on `GET /api/v1/users`)

| Param          | Example                      | Description                                 |
| -------------- | ---------------------------- | ------------------------------------------- |
| `search`       | `?search=john`               | Search across `email` and `role`            |
| `sort`         | `?sort=-createdAt,email`     | Sort by fields (prefix `-` for descending)  |
| `fields`       | `?fields=email,role`         | Select specific fields                      |
| `page`         | `?page=2`                    | Pagination page number                      |
| `limit`        | `?limit=10`                  | Results per page (max 100)                  |
| Filter         | `?role=admin`                | Exact field matching                        |
| Filter (range) | `?createdAt[gte]=2024-01-01` | MongoDB operators: `gte`, `gt`, `lte`, `lt` |

---

## Folder Structure

```
├── controllers/          # Route handlers (business logic)
│   ├── authController.js    # Authentication & password management
│   ├── errorController.js   # Global error handler
│   ├── handlerFactory.js    # Generic CRUD factory
│   └── userController.js    # User-specific handlers
├── middlewares/          # Custom Express middlewares
│   └── validate.js          # Zod validation middleware
├── models/               # Mongoose schemas & models
│   ├── refreshTokenModel.js # Refresh token with TTL index
│   └── userModel.js         # User model with Argon2 hashing
├── routes/               # API endpoint definitions
│   ├── authRoutes.js        # Auth routes
│   └── userRoutes.js        # User routes (RBAC protected)
├── utils/                # Shared utilities
│   ├── appError.js          # Custom error class
│   ├── catchAsync.js        # Async error wrapper
│   ├── email.js             # Nodemailer email sender
│   ├── logger.js            # Pino logger with redaction
│   ├── queryHelper.js       # Filter, search, sort, paginate
│   ├── response.js          # Standardized API responses
│   └── validateEnv.js       # Startup env validation
├── validations/          # Zod schemas
│   ├── authValidation.js    # Auth request schemas
│   └── userValidation.js    # User request schemas
├── app.js                # Express app setup
├── server.js             # Server entry point
├── .env.example          # Environment variable template
└── biome.json            # Biome linter/formatter config
```

---

## Scripts

| Command            | Description                              |
| ------------------ | ---------------------------------------- |
| `npm start`        | Start production server                  |
| `npm run dev`      | Start development server with hot reload |
| `npm run lint`     | Run Biome linter                         |
| `npm run lint:fix` | Auto-fix lint issues                     |
| `npm run format`   | Format code with Biome                   |

---

## Extending This Boilerplate

### Adding a New Resource (e.g., Posts)

1. **Create the model** — `models/postModel.js`
2. **Create validation schemas** — `validations/postValidation.js`
3. **Create the controller** — `controllers/postController.js` (use the factory!)
4. **Create routes** — `routes/postRoutes.js`
5. **Mount the router** in `app.js`

```js
// controllers/postController.js
const Post = require("../models/postModel");
const factory = require("./handlerFactory");

exports.getAllPosts = factory.getAll(Post, ["title", "content"]);
exports.getPost = factory.getOne(Post);
exports.createPost = factory.createOne(Post);
exports.updatePost = factory.updateOne(Post);
exports.deletePost = factory.deleteOne(Post);
```

---

## License

[MIT](LICENSE)
