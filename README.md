# MediSlot Clinic Appointment Booking System

## MongoDB Setup

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set a MongoDB Atlas connection string in `backend/.env`).
2. Seed the initial 3 doctors (one with `isAvailable: false`) and a doctor login account (`doctor@medislot.com` / `doctor123`):
   ```bash
   cd backend
   npm run seed
   ```

## Backend Setup & Run Instructions

```bash
cd backend
npm install
cp .env.example .env
npm start
```

Or start directly with:
```bash
node server.js
```

## Frontend Setup & Run Instructions

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` to the Express backend base URL (default: `http://localhost:5000`).

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured using `npm run build` (`vite build`) in `frontend`:

| Build Mode | Main JS Bundle Size | Lazy `DoctorPanel` Chunk |
| --- | --- | --- |
| Before Lazy Loading (eager import) | 271.88 kB (gzip: 85.73 kB) | None (bundled into main chunk) |
| After Lazy Loading (`React.lazy` + `Suspense`) | 273.39 kB (gzip: 86.36 kB) | `DoctorPanel-OE6DRKl_.js` — 0.49 kB (gzip: 0.30 kB) |

---

## Task 3: Richardson Maturity Model

This API reaches **Level 2** of the Richardson Maturity Model.
It exposes distinct resource-oriented URIs (such as `/api/v1/doctors` and `/api/v1/appointments/:id/cancel`), uses proper HTTP methods (`GET`, `POST`, `PATCH`) aligned with each operation, and returns standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.
