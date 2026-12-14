# Abiturientebi

Teacher platform: students apply to teachers' group classes, businesses sponsor teachers. See [SPEC.md](SPEC.md).

Stack: Next.js 16 (App Router, `src/proxy.ts`), MongoDB + Mongoose, JWT auth (jose + bcryptjs, httpOnly cookie), Tailwind 4 + shadcn/ui (Base UI), next-intl (ka default, en).

## Setup

```bash
cp .env.example .env.local   # fill MONGODB_URI and JWT_SECRET (openssl rand -base64 32)
npm install
npm run seed:admin -- admin@example.com "StrongPass123" "Admin"
npm run dev
```

## Demo mode (no database)

If `MONGODB_URI` is not set, the app runs on in-memory sample data (`src/lib/mock/store.ts`): 6 teachers, 12 classes, sponsors, enrollments.
- A yellow banner marks demo mode; `/login` shows one-click demo accounts (teacher, pending teacher, student, business, admin).
- Teachers can create/edit classes and tick topics; changes reset when the server restarts.
- Password sign-up/login is disabled in demo mode. Set `MONGODB_URI` to switch to the real database.

## Layout

- `src/models` — Mongoose models (User, profiles, Class, Application, Enrollment, Chat, Sponsorship, Review, Notification)
- `src/lib/auth` — JWT sign/verify (`jwt.ts`, edge-safe, used by proxy), session helpers (`session.ts`: `getCurrentUser`, `requireUser(roles)`)
- `src/app/api/auth/*` — register / login / logout / me
- `src/proxy.ts` — optimistic route guard for `/dashboard/*` and `/admin/*`; pages re-check against DB
- `messages/{ka,en}.json` — translations; locale stored in `locale` cookie

## Deploy (Vercel)

Set `MONGODB_URI` and `JWT_SECRET` env vars. In MongoDB Atlas, allow Vercel IPs (or 0.0.0.0/0).
