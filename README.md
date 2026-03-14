# Customer Onboarding Workflow MVP

## Architecture

This project is a full-stack application built with:
- **Frontend**: React 19, React Router, Tailwind CSS, Recharts, Lucide React.
- **Backend**: Express.js, SQLite (as a stand-in for PostgreSQL in this sandbox environment).
- **Authentication**: JWT (JSON Web Tokens) and bcrypt for secure password hashing.

The application follows a standard client-server architecture. The React frontend communicates with the Express backend via RESTful APIs. The backend uses SQLite to store user data, which is a lightweight alternative to PostgreSQL suitable for this MVP and sandbox environment.

### Frontend Structure
- `src/App.tsx`: Main application component with routing logic.
- `src/components/Layout.tsx`: Shared layout with navigation (desktop and mobile).
- `src/pages/Login.tsx`, `src/pages/Register.tsx`: Authentication pages.
- `src/pages/Dashboard.tsx`: Main dashboard for customs brokers to view their stats and onboarded customers.
- `src/pages/Admin.tsx`: Admin dashboard to view all registered users.

### Backend Structure
- `server.ts`: Express server entry point.
- `src/db/index.ts`: Database initialization and connection logic.
- `src/routes/auth.ts`: Authentication routes (`/register`, `/login`).
- `src/routes/dashboard.ts`: Protected routes for fetching dashboard data and user profiles.

## Security Explanation

1. **Password Hashing**: User passwords are never stored in plain text. We use `bcrypt` with a salt round of 10 to hash passwords before storing them in the database. When a user logs in, the provided password is compared against the stored hash using `bcrypt.compare`.
2. **JWT Authentication**: Upon successful login or registration, the server generates a JSON Web Token (JWT) signed with a secret key. This token is sent to the client and stored in `localStorage`.
3. **Protected Routes**: The frontend uses React Router to protect routes that require authentication. If a user is not authenticated, they are redirected to the login page.
4. **API Security**: Backend API routes that require authentication use an `authenticate` middleware. This middleware verifies the JWT sent in the `Authorization` header. If the token is invalid or missing, the request is rejected with a 401 Unauthorized status.
5. **Role-Based Access Control (RBAC)**: The application supports different user roles (e.g., `user`, `admin`). The admin dashboard route (`/api/dashboard/admin/users`) checks the user's role in the decoded JWT and rejects the request with a 403 Forbidden status if the user is not an admin.
6. **SQL Injection Prevention**: We use parameterized queries (e.g., `db.run("INSERT INTO users ... VALUES (?, ?, ?, ?)", [name, email, gstin, hashedPassword])`) to prevent SQL injection attacks.

## Setup Instructions

1. Install dependencies: `npm install`
2. Start the development server: `npm run dev`
3. The server will run on `http://localhost:3000`

## Default Admin User
- **Email**: admin@neximprove.com
- **Password**: admin123
