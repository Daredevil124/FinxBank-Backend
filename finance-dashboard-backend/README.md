# Finance Dashboard Backend

A robust Node.js/Express RESTful API for managing financial records, complete with authentication and Role-Based Access Control (RBAC).

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based guards.
- **Role-Based Access Control (RBAC)**: Distinct permissions for `Viewer`, `Analyst`, and `Admin`.
- **Financial Record Management**: CRUD operations for income and expenses.
- **Dashboard Summary**: Aggregate endpoints for total income, expenses, balance, and recent records.
- **Error Handling**: Centralized global error handling for Mongoose validation, JWT errors, and custom API errors.

## Folder Structure

```text
finance-dashboard-backend/
├── src/
│   ├── app.js                 # Express application setup and route mounting
│   ├── controllers/           # Request handlers (auth, users, records, dashboard)
│   ├── middlewares/           # Custom middlewares (auth, roleGuard, errorHandler)
│   ├── models/                # Mongoose schemas (User, FinancialRecord)
│   └── routes/                # Express routers defining API endpoints
├── .env                       # Environment variables (not in source control)
├── server.js                  # Entry point to start the server
└── package.json               # Project dependencies and scripts
```

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env` file in the root of `finance-dashboard-backend` with the following variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/financedb
   JWT_SECRET=your_super_secret_jwt_key
   NODE_ENV=development
   ```

3. **Start the Server**:
   ```bash
   npm start
   # or for development with nodemon (if installed):
   npm run dev
   ```

## Role-Based Access Control (RBAC) Logic

The system defines three core roles with specific privileges:

1. **Viewer** (Default Role)
   - Can view only their *own* financial records.
   - Can view their *own* dashboard summary (personal totals and balance).
   - Cannot create, update, or delete records.
   - Cannot access user management APIs.

2. **Analyst**
   - Can view *all* financial records across the system.
   - Can view the global dashboard summary.
   - Can create, update, and delete financial records.
   - Cannot access user management APIs.

3. **Admin**
   - Full system access.
   - Can perform all Analyst actions (CRUD on all financial records).
   - Can access the User Management APIs to list, view, update (e.g., change roles), and delete users.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user (defaults to Viewer role).
- `POST /api/auth/login` - Authenticate a user and receive a JWT.

### User Management (Admin Only)
- `GET /api/users` - Get all users.
- `GET /api/users/:id` - Get a specific user.
- `PUT /api/users/:id` - Update a user (useful for role elevation).
- `DELETE /api/users/:id` - Delete a user.

### Financial Records
- `GET /api/financial-records` - Get records (Viewers see only theirs; Analysts/Admins see all). Supports query filters: `?type=income&category=salary&startDate=2023-01-01&endDate=2023-12-31`.
- `GET /api/financial-records/:id` - Get a specific record by ID.
- `POST /api/financial-records` - Create a record (Analyst, Admin).
- `PUT /api/financial-records/:id` - Update a record (Analyst, Admin).
- `DELETE /api/financial-records/:id` - Delete a record (Analyst, Admin).

### Dashboard
- `GET /api/dashboard/summary` - Get aggregated totals (Income, Expense, Balance) and top 5 recent records. Scoped by role.

## Assumptions Made

1. **Default Role Registration**: Any user registering via the standard `/api/auth/register` endpoint is assigned the `Viewer` role by default for security purposes. An `Admin` must manually upgrade a user to `Analyst` or `Admin` via the User Management API.
2. **Data Privacy for Viewers**: It is assumed that Viewers treat the application like a personal finance tracker, only seeing their own scoped data.
3. **Analyst Global Access**: It is assumed Analysts need macro-level access to the organization's data; thus, they can see, create, and edit records globally rather than being restricted to their own.
4. **Data Deletion**: Soft deletes are not implemented; calling `DELETE` permanently removes the record from the MongoDB collection.