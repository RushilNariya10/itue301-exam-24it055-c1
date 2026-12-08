# MediSlot Clinic Appointment Booking System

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
