# 🛒 Products API

A RESTful API built with **TypeScript**, Express 5 and MongoDB for managing products. It has JWT authentication with refresh token rotation, role-based access control, security hardening, automated tests and interactive API docs.

---

## 🚀 Features

- 🔐 User registration and login with **bcrypt**-hashed passwords
- 🎟️ **JWT** access tokens (short-lived) and refresh tokens (long-lived, rotated on every use)
- 🕵️ Refresh token reuse detection: reusing an old token revokes the session
- 👮 Role-based access control (`user` / `admin`)
- 📄 Public product listing and lookup; admin-only create, update and delete
- 🛡️ Security headers (`helmet`), CORS allow-list and rate limiting
- ⚠️ Central error handling with consistent JSON responses and correct status codes
- 📚 **OpenAPI / Swagger UI** docs at `/docs`
- 🧪 Integration tests with **Jest + Supertest + in-memory MongoDB**
- 📝 Structured logging with **pino**
- 🧹 **ESLint** and **Prettier**

---

## 🧱 Tech Stack

| Area     | Tools                                           |
| -------- | ----------------------------------------------- |
| Runtime  | Node.js, TypeScript, Express 5                  |
| Database | MongoDB with Mongoose                           |
| Auth     | jsonwebtoken, bcryptjs                          |
| Security | helmet, cors, express-rate-limit                |
| Docs     | swagger-ui-express (OpenAPI 3)                  |
| Logging  | pino, pino-http, pino-pretty (dev)              |
| Testing  | Jest, ts-jest, Supertest, mongodb-memory-server |
| Quality  | ESLint (typescript-eslint), Prettier            |

---

## 📦 Getting Started

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/your-username/API-CRUD-Simple.git
   cd API-CRUD-Simple
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values. Generate each JWT secret with:

   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. Create the first admin account (uses `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` from `.env`):

   ```bash
   npm run create-admin
   ```

4. Start the server:

   ```bash
   npm run dev                 # development, with auto-reload
   npm run build && npm start  # production
   ```

   The API runs at `http://localhost:3000` and the docs at `http://localhost:3000/docs`.

---

## 📜 Scripts

| Script                  | Description                                 |
| ----------------------- | ------------------------------------------- |
| `npm run dev`           | Start in watch mode with `tsx`              |
| `npm run build`         | Compile TypeScript to `dist/`               |
| `npm start`             | Run the compiled server                     |
| `npm test`              | Run the test suite                          |
| `npm run test:coverage` | Run tests with a coverage report            |
| `npm run typecheck`     | Type-check without emitting files           |
| `npm run lint`          | Lint with ESLint                            |
| `npm run format`        | Format with Prettier                        |
| `npm run create-admin`  | Create an admin or promote an existing user |

> The first `npm test` downloads a MongoDB binary for the in-memory database, so it can take a while.

---

## ⚙️ Environment Variables

| Variable                 | Required | Default       | Description                                      |
| ------------------------ | -------- | ------------- | ------------------------------------------------ |
| `MONGODB_URI`            | ✅       | —             | MongoDB connection string                        |
| `JWT_ACCESS_SECRET`      | ✅       | —             | Secret used to sign access tokens                |
| `JWT_REFRESH_SECRET`     | ✅       | —             | Secret used to sign refresh tokens (must differ) |
| `NODE_ENV`               |          | `development` | `development`, `production` or `test`            |
| `PORT`                   |          | `3000`        | HTTP port                                        |
| `JWT_ACCESS_EXPIRES_IN`  |          | `15m`         | Access token lifetime                            |
| `JWT_REFRESH_EXPIRES_IN` |          | `7d`          | Refresh token lifetime                           |
| `CORS_ORIGINS`           |          | (none)        | Comma-separated list of allowed browser origins  |
| `RATE_LIMIT_MAX`         |          | `100`         | Requests per 15 min on `/api`                    |
| `AUTH_RATE_LIMIT_MAX`    |          | `10`          | Login/register attempts per 15 min               |
| `TRUST_PROXY`            |          | `false`       | Set to `true` behind a reverse proxy             |
| `LOG_LEVEL`              |          | `info`        | pino log level                                   |

---

## 📁 Project Structure

```bash
.
├── src/
│   ├── config/
│   │   ├── env.ts              # Loads and validates environment variables
│   │   └── logger.ts           # pino logger
│   ├── controllers/            # Request handlers
│   ├── docs/openapi.ts         # OpenAPI specification
│   ├── middlewares/            # auth, error handling, rate limiting
│   ├── models/                 # Mongoose models (User, Product)
│   ├── routes/
│   ├── scripts/create-admin.ts
│   ├── types/                  # Express type augmentation (req.user)
│   ├── utils/                  # AppError, pick, JWT helpers
│   ├── app.ts                  # Express app (no network or database side effects)
│   └── server.ts               # Connects to MongoDB, starts listening, graceful shutdown
├── tests/
│   ├── helpers/                # In-memory database and test data factories
│   ├── unit/
│   └── *.test.ts               # Integration tests
├── .env.example
├── eslint.config.mjs
├── jest.config.js
└── tsconfig.json
```

---

## 📮 API Endpoints

Full interactive documentation: **`/docs`** (raw spec at `/docs.json`).

### Auth

| Method | Route                | Auth         | Description                               |
| ------ | -------------------- | ------------ | ----------------------------------------- |
| POST   | `/api/auth/register` | —            | Create an account (role is always `user`) |
| POST   | `/api/auth/login`    | —            | Log in and receive a token pair           |
| POST   | `/api/auth/refresh`  | —            | Exchange a refresh token for a new pair   |
| POST   | `/api/auth/logout`   | Bearer token | Revoke the current refresh token          |
| GET    | `/api/auth/me`       | Bearer token | Get the authenticated user                |

### Products

| Method | Route               | Auth  | Description         |
| ------ | ------------------- | ----- | ------------------- |
| GET    | `/api/products`     | —     | List all products   |
| GET    | `/api/products/:id` | —     | Get a product by ID |
| POST   | `/api/products`     | Admin | Create a product    |
| PUT    | `/api/products/:id` | Admin | Update a product    |
| DELETE | `/api/products/:id` | Admin | Delete a product    |

Send the access token in the `Authorization` header:

```
Authorization: Bearer <accessToken>
```

---

## 🔄 Authentication Flow

1. `POST /api/auth/login` returns an `accessToken` (15 min) and a `refreshToken` (7 days).
2. Use the `accessToken` on protected routes.
3. When it expires (`401`), call `POST /api/auth/refresh` with `{ "refreshToken": "..." }` to get a **new pair**. The old refresh token stops working.
4. If an old refresh token is used again, the API treats it as stolen and revokes the session, so the user has to log in again.

---

## 📌 Examples

**Product**

```json
POST /api/products
{
  "name": "Mechanical Keyboard",
  "quantity": 10,
  "price": 299.99,
  "image": "https://example.com/image.jpg"
}
```

**Error response**

```json
{
  "message": "Validation failed",
  "details": [{ "field": "price", "message": "Price cannot be negative" }]
}
```

---

## ✍️ Author

Developed by **Alsinar**, backend web developer
