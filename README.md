# GharSe — Home food, closer to you.

A hyperlocal marketplace that connects **verified home cooks** with **students and working professionals** who want affordable, home-style food. Built as the capstone project for **Web Development 3** using the MERN stack (MongoDB, Express, React, Node.js).

---

## Table of Contents

1. [Problem Statement](#a-problem-statement)
2. [Solution & Technology Stack](#b-solution--technology-stack)
3. [How to Run the Application](#c-how-to-run-the-application)
4. [Actors / User Roles](#d-actors--user-roles)
5. [Actor-Wise API Documentation](#e-actor-wise-api-documentation)
6. [Project Structure](#project-structure)
7. [Team](#team)

---

## A. Problem Statement

**The problem.** Students living in PGs and hostels around a university, and young professionals living away from home, mostly choose between three poor options: repetitive mess food, expensive delivery apps (with delivery fees, surge pricing and packaged restaurant food), or skipping meals. At the same time, many home cooks nearby have the skill and spare capacity to cook extra portions, but have no simple, trusted way to reach these customers.

**Target users.**

| Group | Need |
|---|---|
| Students / PG residents / young professionals | Affordable, fresh, home-style meals nearby |
| Home cooks (homemakers, aunties running small tiffin kitchens) | A zero-setup way to earn from extra portions |
| Platform operator (GharSe) | A way to keep the marketplace trustworthy and earn a small commission |

**Real-world use case.** A home cook publishes today's menu in the morning ("Rajma Chawal – 15 portions at ₹90"). Nearby customers browse the menu, order before the portions run out, and either pick the food up or get local delivery. The cook accepts the order, marks it ready, and the customer pays cash on pickup/delivery.

**Why it is needed.** GharSe is deliberately *not* a Zomato/Swiggy clone. It focuses on a small local area, **limited daily portions** (cooks never over-commit), **admin-verified kitchens** (trust), and low prices (no restaurant markups). It solves a concrete daily problem for a clearly defined community.

---

## B. Solution & Technology Stack

### Proposed solution

A role-based web application with three kinds of users (Customer, Home Cook, Admin). Cooks publish a *daily menu with limited quantity*; customers discover and order; admins verify cooks and keep the platform healthy.

### Features implemented

**Authentication & security**
- Registration and login with hashed passwords (bcrypt) and **JWT** authentication
- **Role-based access control** (customer / cook / admin) enforced in middleware
- Deactivated accounts are blocked at every request

**Customer**
- Browse today's menu with search, veg/non-veg and max-price filters
- Cart (persisted in localStorage; one order = one cook)
- Place orders for **self pickup** or **local delivery**, Cash on Delivery
- View order history and **cancel pending orders** (portions return to the menu)

**Home cook**
- Register a kitchen (needs admin verification before publishing)
- Publish, hide/show and delete dishes with a fixed number of portions
- Receive orders and move them through `pending → accepted → ready → completed` (or reject)
- Dashboard with sales and net earnings after the 10% platform commission

**Admin**
- Verify or revoke cook kitchens
- Activate / deactivate users
- View all orders, GMV and commission earned
- Remove inappropriate meal listings

**Engineering highlights**
- **Atomic stock control**: `findOneAndUpdate` with a `$gte` guard so two customers can never buy the last portion; stock is rolled back if any part of an order fails, and restored on cancel/reject
- Centralised error handling with a consistent `{ success, message, data }` response format
- Order snapshots item name and price at purchase time
- Responsive UI built with Tailwind CSS

### Technology stack

| Layer | Technology | How it is used |
|---|---|---|
| Frontend | **React 18 + Vite** | Single-page app with component-based UI and fast dev server |
| Routing | **React Router v6** | Client-side routes with a `ProtectedRoute` guard per role |
| Styling | **Tailwind CSS 3** | Utility-first responsive design with a green / cream / yellow brand theme |
| State | **React Context API** | `AuthContext` (session) and `CartContext` (cart, localStorage) |
| Backend | **Node.js + Express** | REST API, routing, middleware |
| Database | **MongoDB + Mongoose** | Schemas for users, meals, orders with validation and indexes |
| Auth | **JSON Web Tokens + bcryptjs** | Stateless auth and password hashing |
| Tooling | dotenv, cors, nodemon | Config, cross-origin requests, auto-reload |

---

## C. How to Run the Application

### Prerequisites

- **Node.js** v18 or later (v20+ recommended) and **npm**
- **MongoDB** — either
  - a local MongoDB Community Server running on `mongodb://127.0.0.1:27017`, or
  - a free MongoDB Atlas cluster (copy its connection string)
- **Git**

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd gharse
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env        # Windows (cmd): copy .env.example .env
```

Edit `backend/.env`:

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/gharse` or your Atlas URI |
| `JWT_SECRET` | Long random string used to sign tokens (**required**) | `s0me-very-long-random-string` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin (CORS) | `http://localhost:5173` |
| `COMMISSION_RATE` | Platform commission on orders | `0.10` |

### 3. Database setup

Make sure MongoDB is running, then load the demo data (creates the database and collections automatically):

```bash
npm run seed
```

This creates the following accounts:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@gharse.in` | `Admin@123` |
| Customer | `customer@gharse.in` | `Customer@123` |
| Cook (verified) | `asha@gharse.in` | `Cook@123` |
| Cook (verified) | `meena@gharse.in` | `Cook@123` |
| Cook (pending verification) | `kavita@gharse.in` | `Cook@123` |

> The seed script **wipes** the users, meals and orders collections. Do not run it against data you want to keep. Seeded meals are dated *today*, so re-run the seed on a new day, or publish fresh meals from a cook account.

### 4. Run the backend

```bash
npm run dev      # auto-reload (nodemon)
# or
npm start        # plain node
```

The console should print `MongoDB connected` and `GharSe API listening on http://localhost:5000`.

### 5. Run the frontend

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

(Optional) `cp .env.example .env` is only needed if the API is hosted elsewhere; in development Vite proxies `/api` to `http://localhost:5000`.

### 6. Access URLs

| What | URL |
|---|---|
| Frontend (web app) | http://localhost:5173 |
| Backend API base | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

### Production build (optional)

```bash
cd frontend
npm run build      # outputs frontend/dist
```

Set `VITE_API_URL` to the deployed API URL (for example `https://your-api.example.com/api`) before building, and set `CLIENT_URL` in the backend to the deployed frontend URL.

### Suggested demo flow

1. Log in as **Customer** → browse the menu → add to cart → place a pickup order.
2. Log in as **Cook (Asha)** → *Incoming orders* → Accept → Mark ready → Complete.
3. Log in as **Admin** → *Cooks* → verify **Kavita**; check orders and commission.
4. Log in as **Kavita** → publish a new dish.

---

## D. Actors / User Roles

| Actor | How they get an account | Responsibilities & permissions |
|---|---|---|
| **Guest** (not logged in) | — | Browse today's menu and verified cooks; register; log in. Cannot order. |
| **Customer** | Self-registration (`role: customer`) | Manage own profile; add meals to cart; place orders (pickup or delivery, COD); view own orders; cancel own **pending** orders. Cannot see other users' orders. |
| **Home Cook / Seller** | Self-registration (`role: cook`); **must be verified by an admin** | Manage own kitchen profile; publish, update, hide and delete own meals (only after verification); view and process orders addressed to them (accept / reject / ready / complete); view own earnings. Cannot touch other cooks' meals or orders. |
| **Admin** | Created by the seed script (cannot self-register) | Verify / revoke cooks; activate / deactivate users (not other admins); view all users, orders and meals; remove listings; view platform statistics (GMV, commission). |

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`

**Response format** (all endpoints):

```json
{ "success": true,  "message": "Human readable message", "data": { } }
{ "success": false, "message": "What went wrong" }
```

**Authentication:** protected endpoints require the header `Authorization: Bearer <JWT>`. The token is returned by *register* and *login*.

**Common error codes:** `400` validation error · `401` missing/invalid token · `403` wrong role, deactivated account, or unverified cook · `404` not found · `409` conflict (duplicate email, sold-out meal).

### Endpoint summary

#### Actor: Guest (public)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register as customer or cook |
| POST | `/api/auth/login` | Log in |
| GET | `/api/meals` | Browse today's menu (filters supported) |
| GET | `/api/meals/:id` | View one meal |
| GET | `/api/cooks` | List verified kitchens |
| GET | `/api/health` | API health check |

#### Actor: Customer

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/auth/me` | View profile |
| PUT | `/api/auth/me` | Update profile |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/my-orders` | View own orders |
| GET | `/api/orders/:id` | View one own order |
| PATCH | `/api/orders/:id/cancel` | Cancel own pending order |

#### Actor: Home Cook

| Method | Endpoint | Description |
|---|---|---|
| GET / PUT | `/api/auth/me` | View / update profile and kitchen details |
| GET | `/api/cook/meals` | List own meals |
| POST | `/api/cook/meals` | Publish a meal (verified cooks only) |
| PUT | `/api/cook/meals/:id` | Update a meal (verified cooks only) |
| DELETE | `/api/cook/meals/:id` | Delete a meal (verified cooks only) |
| GET | `/api/cook/orders` | View incoming orders |
| PATCH | `/api/cook/orders/:id/status` | Accept / reject / ready / complete |
| GET | `/api/cook/stats` | Sales and earnings summary |
| GET | `/api/orders/:id` | View an order addressed to them |

#### Actor: Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | List users (`?role=`) |
| PATCH | `/api/admin/users/:id/status` | Activate / deactivate a user |
| GET | `/api/admin/cooks/pending` | Cooks awaiting verification |
| PATCH | `/api/admin/cooks/:id/verify` | Verify / revoke a cook |
| GET | `/api/admin/orders` | List all orders (`?status=`) |
| GET | `/api/admin/meals` | List all meals |
| DELETE | `/api/admin/meals/:id` | Remove a meal listing |
| GET | `/api/orders/:id` | View any order |

---

### Guest APIs

#### `POST /api/auth/register` — Register
**Auth:** none. **Body:**

| Field | Required | Notes |
|---|---|---|
| `name`, `email`, `password` | yes | password ≥ 6 chars, email unique |
| `role` | no | `customer` (default) or `cook` |
| `kitchenName` | yes if cook | |
| `phone`, `address`, `area`, `bio` | no | |

Example request (customer):

```json
{
  "name": "Riya Sharma",
  "email": "riya@example.com",
  "password": "secret123",
  "role": "customer",
  "phone": "9876543210",
  "area": "Sector 3"
}
```

Example request (cook):

```json
{
  "name": "Asha Devi",
  "email": "asha@example.com",
  "password": "secret123",
  "role": "cook",
  "kitchenName": "Asha's Rasoi",
  "area": "Sector 3"
}
```

Response `201`:

```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "_id": "665f1c...", "name": "Riya Sharma", "email": "riya@example.com", "role": "customer", "isActive": true }
  }
}
```

A cook registration returns the message `"Registered. Your kitchen will appear once an admin verifies it."` and `isVerified: false`.

#### `POST /api/auth/login` — Login
**Auth:** none. **Body:** `{ "email": "customer@gharse.in", "password": "Customer@123" }`

Response `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": { "token": "eyJhbGciOi...", "user": { "_id": "665f1c...", "name": "Riya Sharma", "role": "customer" } }
}
```

Error `401`: `{ "success": false, "message": "Invalid email or password" }`

#### `GET /api/meals` — Browse today's menu
**Auth:** none. Returns only meals from **verified, active** cooks with portions remaining.
**Query params (all optional):** `q` (name search), `isVeg` (`true`/`false`), `maxPrice`, `area`, `cook` (cook id), `date` (`YYYY-MM-DD`, default today).

Example request: `GET /api/meals?isVeg=true&maxPrice=100`

Response `200`:

```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "_id": "665f2a...",
      "name": "Rajma Chawal",
      "description": "Slow-cooked rajma with jeera rice and salad",
      "price": 90,
      "isVeg": true,
      "quantityAvailable": 15,
      "menuDate": "2026-11-29",
      "cook": { "_id": "665f1d...", "name": "Asha Devi", "kitchenName": "Asha's Rasoi", "area": "Sector 3" }
    }
  ]
}
```

#### `GET /api/meals/:id` — Single meal
**Auth:** none. Returns one meal object (same shape as above) or `404`.

#### `GET /api/cooks` — Verified kitchens
**Auth:** none. Returns `[{ "_id", "name", "kitchenName", "bio", "area" }]`.

---

### Customer APIs
All require `Authorization: Bearer <token>` of a **customer**, unless noted.

#### `GET /api/auth/me` — View profile
Any logged-in user. Response `200`: `{ "success": true, "message": "OK", "data": { "_id": "...", "name": "Riya Sharma", "email": "...", "role": "customer", "address": "PG 12, Sector 3" } }`

#### `PUT /api/auth/me` — Update profile
Any logged-in user. **Body** (any of): `name`, `phone`, `address`, `area`, `password`; cooks may also send `kitchenName`, `bio`.

```json
{ "phone": "9000000000", "address": "PG 14, Sector 3" }
```

Response `200`: `{ "success": true, "message": "Profile updated", "data": { ...updated user } }`

#### `POST /api/orders` — Place an order
**Body:**

| Field | Required | Notes |
|---|---|---|
| `items[]` | yes | each `{ mealId, quantity }`; all meals must be from **one** cook |
| `fulfilmentType` | no | `pickup` (default) or `delivery` |
| `deliveryAddress` | if delivery | falls back to profile address |
| `note` | no | max 200 chars |

Example request:

```json
{
  "items": [
    { "mealId": "665f2a...", "quantity": 2 }
  ],
  "fulfilmentType": "delivery",
  "deliveryAddress": "PG 12, Sector 3",
  "note": "Less spicy please"
}
```

Response `201`:

```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "_id": "665f3b...",
    "orderNumber": "GS-LX4K2P57",
    "items": [{ "meal": "665f2a...", "name": "Rajma Chawal", "price": 90, "quantity": 2 }],
    "totalAmount": 180,
    "commission": 18,
    "fulfilmentType": "delivery",
    "paymentMethod": "COD",
    "status": "pending"
  }
}
```

Errors: `409` meal sold out / not enough portions; `400` items from different cooks or missing address; `403` if not a customer.

#### `GET /api/orders/my-orders` — Own orders
Response `200`: array of orders (newest first), each with `cook` (`name, kitchenName, phone, area`) populated.

#### `GET /api/orders/:id` — One order
Allowed for the customer who placed it (also the cook who received it, or an admin). Otherwise `403`.

#### `PATCH /api/orders/:id/cancel` — Cancel order
Only while status is `pending`. No body. Response `200`: `{ "success": true, "message": "Order cancelled", "data": { ...order, "status": "cancelled" } }`. Reserved portions are returned to the menu. Error `400`: `Only pending orders can be cancelled`.

---

### Home Cook APIs
All require the token of a **cook**. Meal management additionally requires the cook to be **verified** (otherwise `403 Your kitchen is awaiting admin verification`).

#### `GET /api/cook/meals` — Own meals
Optional `?date=YYYY-MM-DD`. Response `200`: array of meals including inactive ones.

#### `POST /api/cook/meals` — Publish a meal
**Body:**

| Field | Required | Notes |
|---|---|---|
| `name` | yes | |
| `price` | yes | ≥ 1 |
| `quantity` | yes | whole number ≥ 1 (portions available) |
| `description`, `isVeg` | no | `isVeg` defaults to `true` |
| `menuDate` | no | defaults to today |

```json
{
  "name": "Aloo Paratha (2) + Curd",
  "description": "Stuffed parathas with white butter",
  "price": 70,
  "quantity": 20,
  "isVeg": true
}
```

Response `201`: `{ "success": true, "message": "Meal published", "data": { "_id": "...", "name": "Aloo Paratha (2) + Curd", "price": 70, "quantityAvailable": 20, "quantityPublished": 20, "menuDate": "2026-11-29", "isActive": true } }`

#### `PUT /api/cook/meals/:id` — Update a meal
**Body** (any of): `name`, `description`, `price`, `isVeg`, `isActive`, `quantity` (resets remaining portions).

```json
{ "isActive": false }
```

Response `200`: `{ "success": true, "message": "Meal updated", "data": { ...meal } }`. `404` if the meal belongs to another cook.

#### `DELETE /api/cook/meals/:id` — Delete a meal
Response `200`: `{ "success": true, "message": "Meal deleted", "data": null }`

#### `GET /api/cook/orders` — Incoming orders
Optional `?status=pending|accepted|ready|completed|rejected|cancelled`. Response `200`: array of orders with `customer` (`name, phone, address`) populated.

#### `PATCH /api/cook/orders/:id/status` — Process an order
**Body:** `{ "status": "accepted" }`

Allowed transitions: `pending → accepted | rejected`, `accepted → ready`, `ready → completed`. Rejecting returns the portions to the menu.

Response `200`: `{ "success": true, "message": "Order accepted", "data": { ...order } }`
Error `400`: `Cannot move order from 'pending' to 'completed'. Allowed: accepted, rejected`

#### `GET /api/cook/stats` — Earnings summary
Response `200`:

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "totalOrders": 12,
    "pendingOrders": 2,
    "completedOrders": 9,
    "grossSales": 1260,
    "commissionPaid": 126,
    "netEarnings": 1134
  }
}
```

(Cooks also use `GET/PUT /api/auth/me` for their profile and `GET /api/orders/:id` for an order addressed to them.)

---

### Admin APIs
All require the token of an **admin**.

#### `GET /api/admin/stats` — Platform statistics
Response `200`:

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "customers": 40, "verifiedCooks": 6, "pendingCooks": 2, "meals": 31,
    "totalOrders": 120, "completedOrders": 97, "gmv": 11640, "commissionEarned": 1164
  }
}
```

#### `GET /api/admin/users` — All users
Optional `?role=customer|cook|admin`. Response `200`: array of users (passwords are never returned).

#### `PATCH /api/admin/users/:id/status` — Activate / deactivate
**Body:** `{ "isActive": false }`. Response `200`: `{ "success": true, "message": "User deactivated", "data": { ...user } }`. Admin accounts cannot be deactivated (`400`).

#### `GET /api/admin/cooks/pending` — Cooks awaiting verification
Response `200`: array of cook users with `isVerified: false`.

#### `PATCH /api/admin/cooks/:id/verify` — Verify / revoke a cook
**Body:** `{ "verified": true }` (send `false` to revoke).
Response `200`: `{ "success": true, "message": "Cook verified", "data": { ...cook, "isVerified": true } }`

#### `GET /api/admin/orders` — All orders
Optional `?status=`. Response `200`: array of orders with `customer` (`name, email`) and `cook` (`name, kitchenName`).

#### `GET /api/admin/meals` — All meals
Response `200`: array of meals with the cook populated.

#### `DELETE /api/admin/meals/:id` — Remove a listing
Response `200`: `{ "success": true, "message": "Meal removed", "data": null }`

---

## Project Structure

```
gharse/
├── README.md
├── .gitignore
├── backend/
│   ├── server.js                 # Express app entry point
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/db.js          # MongoDB connection
│       ├── models/               # User, Meal, Order (Mongoose schemas)
│       ├── middleware/           # auth (JWT + roles), error handling
│       ├── controllers/          # auth, meal, order, cook, admin
│       ├── routes/               # route definitions per actor
│       ├── utils/helpers.js
│       └── seed.js               # demo data
└── frontend/
    ├── index.html
    ├── vite.config.js            # dev proxy -> backend
    ├── tailwind.config.js
    └── src/
        ├── api.js                # fetch wrapper with JWT
        ├── context/              # AuthContext, CartContext
        ├── components/           # Navbar, ProtectedRoute, StatusBadge
        └── pages/                # Home, Login, Register, Cart, MyOrders,
                                  # CookDashboard, AdminDashboard
```

## Scope Notes

Intentionally **not** in this MVP: online payments, live GPS tracking, AI recommendations, loyalty or referral programs, subscriptions, multi-city support, in-app chat and native mobile apps. Payment is Cash on Delivery / pickup only.

## Team

| Name | Roll No. | Contribution |
|---|---|---|
| Kumari Pratibha | 2501010123 | _fill in_ |
| _Teammate_ | _roll no._ | _fill in_ |

*K.R. Mangalam University — B.Tech CSE (Core), Web Development 3 Capstone*
