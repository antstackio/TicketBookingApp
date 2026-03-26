# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start dev server with Turbopack
- `npm run build` — Production build (also runs TypeScript checking)
- `npm run lint` — ESLint
- `npx prisma db push` — Sync schema changes to SQLite database
- `npx prisma studio` — Open browser-based DB viewer

## Architecture

**ParkEasy** is a parking lot management MVP. Lot owners check in vehicles, track parking duration with live timers, calculate fees on exit, and collect payment.

### Tech Stack
- Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma 5 + SQLite
- No authentication (single-user MVP)
- `@/*` path alias maps to `src/*`

### Session State Machine
Sessions follow a strict state progression enforced by the API:
```
active → completed → paid
```
- **active**: Vehicle is parked, live timer running. Can be cancelled (DELETE).
- **completed**: Vehicle exited, duration and cost calculated. Awaiting payment.
- **paid**: Payment collected. Terminal state.

State transitions use action-based PUT requests (`{ action: "end" }` or `{ action: "pay" }`) rather than generic field updates. The API rejects invalid transitions (e.g., paying an active session).

### Data Flow
- Dashboard (`src/app/page.tsx`) is a client component that fetches from `/api/sessions` with optional `?status=` filter
- GET `/api/sessions` returns `{ sessions, stats }` where stats are always computed across all sessions (not filtered)
- `LiveTimer` component runs a 1-second `setInterval` client-side using `getElapsed()` and `calculateCost()` from `src/lib/utils.ts` — no server polling
- Session detail page (`src/app/sessions/[id]/page.tsx`) renders different views (timer / receipt / paid stamp) based on `session.status`

### API Routes
- `src/app/api/sessions/route.ts` — GET (list + stats) and POST (check in vehicle)
- `src/app/api/sessions/[id]/route.ts` — GET, PUT (action-based: end/pay), DELETE (cancel active only)

Dynamic route params are typed as `Promise<{ id: string }>` (Next.js 16 convention).

### Shared Types and Utilities
- `src/lib/types.ts` — `ParkingSession` and `DashboardStats` interfaces used across all components
- `src/lib/utils.ts` — `cn()` (Tailwind class merge), `formatCurrency()`, `formatDate()`, `formatTime()`, `formatDuration()`, `getElapsed()`, `calculateCost()`
- `src/lib/prisma.ts` — Prisma client singleton (prevents duplicate instances in dev hot-reload)

### Pricing
- Default rates: $5/hr for cars, $2/hr for bikes (configurable per session at check-in)
- Minimum 15-minute charge on exit
- Cost calculation: `(billableMinutes / 60) * ratePerHour`

### Database
- SQLite at `prisma/dev.db` (gitignored)
- Single model: `ParkingSession` with nullable `exitTime`, `duration`, `totalCost` (populated on session end)
