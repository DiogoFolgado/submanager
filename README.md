# SubManager

A personal subscription management app. Track all your recurring subscriptions, categorize them by sector, and gain financial insight into your monthly and annual spending.

## Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + TanStack Query + Zustand + Recharts
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Single-user, password-protected, JWT + httpOnly cookie

## Quick Start

### 1. Start the database

```bash
docker compose up -d
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run migrations and seed

```bash
npm run db:migrate
npm run db:seed
```

### 4. Start dev servers

```bash
npm run dev
```

- Client: http://localhost:5173
- Server API: http://localhost:4000
- pgAdmin: http://localhost:5050 (admin@submanager.local / admin)

### 5. First login

On first visit, you'll be prompted to set a password. After that, use that password to log in.

## Features

- **Dashboard**: KPI cards (monthly/annual spend, active count), spending by category donut chart, monthly trend area chart, upcoming renewals
- **Subscriptions**: Full CRUD, status management (active/paused/trial/cancelled), price history tracking, category and payment method association, logo auto-fetch
- **Analytics**: 24-month trend chart, year-over-year comparison bar chart, category breakdown table
- **Settings**: Display currency, dark/light/system theme, custom categories, payment methods, CSV/JSON export
- **Standout**: "Dead Weight" detection (paused 60+ days), price creep history, upcoming renewal alerts

## Environment Variables

See `.env.example`. Copy to `server/env/.env.development` and adjust.

```env
DATABASE_URL=postgresql://submanager:submanager_pass@localhost:5432/submanager
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
PORT=4000
CLIENT_URL=http://localhost:5173
```
