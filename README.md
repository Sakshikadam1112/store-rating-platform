# Store Rating Platform

A full-stack web application that allows users to discover stores, submit ratings, and manage store listings. Built as an internship project using Node.js/Express on the backend, React on the frontend, and MySQL as the database.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [User Roles](#user-roles)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Option A: Docker (Recommended)](#option-a-docker-recommended)
  - [Option B: Manual Setup](#option-b-manual-setup)
- [Environment Variables](#environment-variables)
- [Default Seed Accounts](#default-seed-accounts)
- [Running Tests](#running-tests)
- [Frontend Pages](#frontend-pages)

---

## Project Overview

The Store Rating Platform allows three types of users to interact with stores:

- **Admins** manage users and stores, and view dashboard analytics.
- **Store Owners** view ratings and feedback for their stores.
- **Regular Users** browse stores, submit ratings (1–5 stars with a comment), and manage their own profile.

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Backend   | Node.js, Express.js                             |
| Frontend  | React 18, Vite, Tailwind CSS, React Router v6   |
| Database  | MySQL 8.0                                       |
| Auth      | JWT (Access + Refresh tokens via HTTP-only cookie) |
| DevOps    | Docker, Docker Compose                          |
| Testing   | Jest, Supertest                                 |

---

## Features

- JWT-based authentication with access and refresh tokens
- Role-based access control (Admin / Owner / User)
- Store listing with search and filter support
- One rating per user per store (submit or update)
- Admin dashboard with platform statistics
- Store owner dashboard with rating analytics
- User dashboard showing personal ratings history
- Password change with current-password verification
- Input validation and sanitization on all endpoints
- Rate limiting on login and global API routes
- Pagination on list endpoints
- Seed script for default demo accounts and stores
- Docker Compose for one-command local setup

---

## Project Structure

```
store-rating-platform/
├── backend/
│   ├── app.js                  # Express app setup (middleware, routes)
│   ├── server.js               # HTTP server entry point
│   ├── .env.example            # Environment variable template
│   ├── Dockerfile
│   └── src/
│       ├── config/
│       │   ├── db.js           # MySQL connection pool
│       │   ├── env.js          # Env variable loader
│       │   └── seed.js         # Database seeder
│       ├── controllers/        # Request handlers
│       ├── middleware/
│       │   ├── auth.js         # JWT verification
│       │   ├── roles.js        # Role authorization
│       │   ├── rateLimiter.js  # Rate limiting
│       │   ├── sanitize.js     # Input sanitization
│       │   └── errorHandler.js
│       ├── models/
│       │   └── queryHelpers.js
│       ├── routes/             # Express route definitions
│       ├── services/           # Business logic layer
│       ├── utils/              # ApiError, ApiResponse, asyncHandler
│       └── validations/        # express-validator rules
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.cjs
│   └── src/
│       ├── api/
│       │   ├── axios.js        # Axios instance with interceptors
│       │   └── endpoints.js    # All API call functions
│       ├── components/
│       │   ├── layout/         # Header, Sidebar, DashboardLayout
│       │   └── ui/             # Reusable UI components
│       ├── context/
│       │   ├── AuthContext.jsx # Global auth state
│       │   └── ThemeContext.jsx
│       ├── hooks/              # useDebounce, usePagination, useToast
│       ├── pages/
│       │   ├── admin/          # AdminDashboard, UserManagement, StoreManagement
│       │   ├── auth/           # Login, Register
│       │   ├── owner/          # OwnerDashboard
│       │   ├── shared/         # Profile
│       │   ├── stores/         # StoreList, StoreDetail
│       │   └── user/           # UserDashboard
│       ├── routes/             # AppRouter, ProtectedRoute, RoleRoute
│       └── utils/              # exportCSV, formatters
├── mysql/
│   └── init.sql                # DB and table creation script
└── docker-compose.yml
```

---

## Database Schema

### `users`

| Column       | Type                          | Notes                          |
|--------------|-------------------------------|--------------------------------|
| id           | INT AUTO_INCREMENT PK         |                                |
| name         | VARCHAR(255)                  | Min 20 characters              |
| email        | VARCHAR(255) UNIQUE           |                                |
| password     | VARCHAR(255)                  | bcrypt hashed                  |
| role         | ENUM('admin','owner','user')  | Default: `user`                |
| address      | VARCHAR(400)                  |                                |
| created_at   | DATETIME                      |                                |
| updated_at   | DATETIME                      |                                |

### `stores`

| Column         | Type             | Notes                             |
|----------------|------------------|-----------------------------------|
| id             | INT AUTO_INCREMENT PK |                              |
| owner_id       | INT (FK → users) | SET NULL on owner delete          |
| name           | VARCHAR(255)     |                                   |
| email          | VARCHAR(255)     |                                   |
| address        | VARCHAR(400)     |                                   |
| average_rating | DECIMAL(3,1)     | Maintained by rating service      |
| rating_count   | INT              |                                   |
| created_at     | DATETIME         |                                   |
| updated_at     | DATETIME         |                                   |

### `ratings`

| Column     | Type                    | Notes                                  |
|------------|-------------------------|----------------------------------------|
| id         | INT AUTO_INCREMENT PK   |                                        |
| user_id    | INT (FK → users)        | CASCADE delete                         |
| store_id   | INT (FK → stores)       | CASCADE delete                         |
| rating     | TINYINT                 | Value 1–5                              |
| comment    | VARCHAR(400)            | Optional                               |
| created_at | DATETIME                |                                        |
| updated_at | DATETIME                |                                        |
|            | UNIQUE (user_id, store_id) | One rating per user per store       |

---

## User Roles

| Role    | Permissions                                                                 |
|---------|-----------------------------------------------------------------------------|
| `admin` | Create/update/delete stores, manage users, view all stats                   |
| `owner` | View their store's ratings and analytics via Owner Dashboard                |
| `user`  | Browse stores, submit/update ratings, manage profile                        |

---

## API Endpoints

All endpoints are prefixed with `/api`.

### Auth — `/api/auth`

| Method | Path              | Auth     | Description                   |
|--------|-------------------|----------|-------------------------------|
| POST   | `/register`       | Public   | Register a new user           |
| POST   | `/login`          | Public   | Login, returns access token   |
| POST   | `/refresh`        | Public   | Refresh access token          |
| GET    | `/me`             | Required | Get current user info         |
| PUT    | `/profile`        | Required | Update name/email/address     |
| PUT    | `/change-password`| Required | Change password               |

### Stores — `/api/stores`

| Method | Path    | Auth          | Description                          |
|--------|---------|---------------|--------------------------------------|
| GET    | `/`     | Public        | List stores (search, filter, paginate) |
| GET    | `/:id`  | Public        | Get single store details             |
| POST   | `/`     | Admin only    | Create a new store                   |
| PUT    | `/:id`  | Admin / Owner | Update store info                    |
| DELETE | `/:id`  | Admin only    | Delete a store                       |

### Ratings — `/api/ratings`

| Method | Path           | Auth     | Description                        |
|--------|----------------|----------|------------------------------------|
| POST   | `/`            | Required | Submit or update a rating (1–5)    |
| GET    | `/store/:storeId` | Public | Get all ratings for a store       |
| GET    | `/my`          | Required | Get current user's ratings         |

### Users — `/api/users`

| Method | Path   | Auth       | Description           |
|--------|--------|------------|-----------------------|
| GET    | `/`    | Admin only | List all users        |
| GET    | `/:id` | Admin only | Get user by ID        |
| DELETE | `/:id` | Admin only | Delete a user         |

### Admin — `/api/admin`

| Method | Path     | Auth       | Description                  |
|--------|----------|------------|------------------------------|
| GET    | `/stats` | Admin only | Platform dashboard statistics |

### Health

| Method | Path      | Description                  |
|--------|-----------|------------------------------|
| GET    | `/health` | Server health check          |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MySQL](https://www.mysql.com/) 8.0 **or** [Docker](https://www.docker.com/) + Docker Compose

---

### Option A: Docker (Recommended)

This spins up MySQL, the backend, and the frontend together in one command.

```bash
# Clone the repository
git clone <your-repo-url>
cd store-rating-platform

# Start all services
docker compose up --build
```

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:5173       |
| Backend  | http://localhost:4000       |
| MySQL    | localhost:3306              |

To stop: `docker compose down`  
To also remove the database volume: `docker compose down -v`

---

### Option B: Manual Setup

#### 1. Database

```sql
-- Run the init script against your MySQL instance
mysql -u root -p < mysql/init.sql
```

#### 2. Backend

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your DB credentials and JWT secret

# (Optional) Seed demo data
node src/config/seed.js

# Start development server
npm run dev
```

The backend will be available at `http://localhost:4000`.

#### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## Environment Variables

Create a `.env` file in the `backend/` directory based on `.env.example`:

```env
PORT=4000
NODE_ENV=development

# MySQL connection
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=store_rating
DB_USER=root
DB_PASS=your_password

# JWT
JWT_SECRET=change_this_to_a_strong_secret
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# Frontend origin for CORS
CORS_ORIGIN=http://localhost:5173
```

> **Important:** Always change `JWT_SECRET` to a strong random string before any deployment.

---

## Default Seed Accounts

Run `node backend/src/config/seed.js` to populate the database with these demo accounts (all use password `Password123!`):

| Role    | Email                 | Password      |
|---------|-----------------------|---------------|
| Admin   | admin@example.com     | Password123!  |
| Owner   | owner@example.com     | Password123!  |
| User    | poo@gmail.com         | Password123!  |

Two sample stores are also created and assigned to the owner account.

---

## Running Tests

```bash
cd backend
npm test
```

Tests use Jest and Supertest against the Express app. The test suite includes a health check smoke test. Run in watch mode during development with `npm run test:watch`.

---

## Frontend Pages

| Path                  | Access       | Description                        |
|-----------------------|--------------|------------------------------------|
| `/stores`             | Public       | Browse and search stores           |
| `/stores/:id`         | Public       | Store detail and ratings           |
| `/login`              | Public       | Login form                         |
| `/register`           | Public       | Registration form                  |
| `/profile`            | Authenticated| Edit profile and change password   |
| `/dashboard`          | Authenticated| User's personal ratings history    |
| `/owner/dashboard`    | Owner only   | Store analytics and ratings        |
| `/admin/dashboard`    | Admin only   | Platform-wide statistics           |
| `/admin/users`        | Admin only   | Manage all users                   |
| `/admin/stores`       | Admin only   | Manage all stores                  |
