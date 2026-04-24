# World-Class Express MongoDB Javascript Starter

A production-ready Node.js, Express, and MongoDB backend boilerplate.

## Features

- **Security**: Basic, Bearer Token authentication & Advanced refresh token logic, Rate-limiting, Helmet, CORS configured
- **Validation**: Schema-based validation using Zod
- **Performance**: Compression, caching optimizations
- **DX**: Biome linter and formatter, global error handling
- **Database**: Mongoose ORM configured with advanced QueryHelper with pagination, filtering, search and sorting

## Quick Start

1. Install dependencies
   ```bash
   npm install
   ```
2. Setup environment variables
   ```bash
   cp .env.example .env
   ```
   Add your MongoDB connection string in the `.env` file.
3. Start the dev server
   ```bash
   npm run dev
   ```

## Folder Structure

- `/controllers` - Route handlers
- `/models` - Mongoose schemas
- `/routes` - API endpoint definitions
- `/middlewares` - Custom Express middlewares (like Zod validation)
- `/validations` - Zod schema definitions
- `/utils` - Helpers, custom error classes, response standardization
