## Backend (Node.js + Express + MongoDB)

This backend is an optional bonus. It provides JWT authentication and APIs for service providers and appointments.

### Setup

1. Copy env file:

```bash
cp .env.example .env
```

2. Update `.env` values (especially `MONGO_URI` and `JWT_SECRET`).

3. Install and run:

```bash
npm install
npm run dev
```

Server runs on `http://localhost:5000` by default.

### API Endpoints

- `GET /health`
- `POST /api/auth/register` `{ name, email, password }`
- `POST /api/auth/login` `{ email, password }`
- `GET /api/providers`
- `GET /api/providers/:id`
- `GET /api/appointments` (Bearer token)
- `POST /api/appointments` (Bearer token) `{ providerId, date, timeSlot }`
- `DELETE /api/appointments/:id` (Bearer token)

### Notes

- Providers are automatically seeded into MongoDB on first start if the collection is empty.

