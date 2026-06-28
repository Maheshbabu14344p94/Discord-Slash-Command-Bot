# Nebula Command Center - Developer Quick Start

## Command Reference

### Build and Install
- Install all dependencies: `npm install`
- Build all workspaces: `npm run build`

### Database Commands (Prisma SQLite)
- Generate Prisma Client: `npm run prisma:generate`
- Push schema to SQLite DB: `npm run prisma:migrate`
- Seed mock database data: `npm run prisma:seed`

### Run in Development
- Run both API and Next.js concurrently: `npm run dev`
- Run only Next.js frontend (port 3000): `npm run dev:web`
- Run only Express API backend (port 3001): `npm run dev:api`

### Production Run
- Start production servers: `npm run start`

---

## Code Guidelines & Standards

### 1. Separation of Concerns
- **Controllers** (`apps/api/src/controllers`): Validate incoming payloads and orchestrate responses. Avoid writing direct business logic here.
- **Services** (`apps/api/src/services`): Contain business logic, trigger external APIs (Discord, Slack, Gemini), and queue background jobs.
- **WebSocket Gateway** (`apps/api/src/websocket`): Manages real-time notifications to the client.
- **Database Schema** (`apps/api/prisma`): All models must maintain strict compatibility between SQLite (local dev) and PostgreSQL (production).

### 2. Frontend Development (Next.js 15 App Router)
- **Design system**: Adhere to the luxury dark-first glassmorphism color palette defined in `tailwind.config.js` (`#070B14`, `#0F172A`, glass).
- **Interactive motions**: Use Framer Motion for staggered entries, hovering, and transitions.
- **Tactile sounds**: Call the browser-synthesized `useSound()` hook on active hover and click events.
- **Frictionless fallback**: Implement client-side simulation modes inside components. If the API client fails to fetch, resolve queries with mock analytics so the UI remains fully functional.
- **Strict TypeScript**: Never use `any` when explicit type interfaces can be defined.
