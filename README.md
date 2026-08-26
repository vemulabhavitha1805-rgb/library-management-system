## LibraFlow — Library Management System

A full-stack library management system for administrators. It supports secure admin sign-in, book and member CRUD, search, dashboard totals, and safe issue/return workflows that keep book availability accurate.

### Tech stack

- Node.js and Express
- MySQL 8+
- EJS, Bootstrap 5, and vanilla JavaScript

### Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`, then set your MySQL credentials and a long `JWT_SECRET`.
3. Create the database tables: `mysql -u root -p < database/schema.sql`.
4. Start the app: `npm run dev`.
5. Open `http://localhost:5000`.

### First administrator

Create the first admin once, before signing in:

```bash
curl -X POST http://localhost:5000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"choose-a-secure-password"}'
```

After the first administrator exists, creating further administrators requires a valid authenticated request. Never commit `.env`; it contains database credentials and your JWT secret.

### Quality check

Run `npm run check` to validate the server-side JavaScript syntax.
