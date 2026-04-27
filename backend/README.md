# Ticketing API (Fastify + MongoDB)

Backend untuk frontend ticketing (guest checkout + admin dashboard).

## 1) Setup

1. Copy env:

   - `cp .env.example .env` (Linux/macOS)  
   - atau copy manual file `.env.example` jadi `.env` di Windows

2. Install dependency:

   - `npm install`

3. Pastikan MongoDB aktif di `MONGODB_URI`.

## 2) Jalankan

- Dev: `npm run dev`
- Start: `npm run start`

Default server: `http://localhost:8080`
Base API: `http://localhost:8080/api`

## 3) Akun admin default

- Email: sesuai `ADMIN_EMAIL` di env
- Password: sesuai `ADMIN_PASSWORD` di env

## 4) Endpoint utama

- Public:
  - `GET /api/tickets`
  - `GET /api/tickets/:id`
  - `POST /api/orders/guest-checkout`
  - `GET /api/guest/tickets/:token`
  - `GET /api/guest/tickets/:token/pdf`
  - `GET /api/guest/tickets/:token/google-wallet`

- Admin:
  - `POST /api/admin/auth/login`
  - `GET /api/admin/analytics/overview`
  - `GET /api/admin/orders`
  - `GET /api/admin/orders/:id`
  - `POST /api/admin/orders/:id/resend-email`
  - `POST /api/admin/orders/:id/confirm-manual`
  - `POST /api/admin/files/presign`
  - `POST /api/admin/tickets`
