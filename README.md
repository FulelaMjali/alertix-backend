# TicketAlert API

Fastify + tRPC + Prisma backend for TicketAlert.

## Prerequisites
- Node.js 20+
- PostgreSQL (or a Supabase project)
- Redis (or an Upstash Redis instance)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your values
cp .env.example .env

# 3. Generate Prisma client from schema
npm run db:generate

# 4. Run database migrations
npm run db:migrate

# 5. Start the dev server (hot-reload)
npm run dev
```

The API will be available at `http://localhost:4000`.
Health check: `GET http://localhost:4000/health`

## Running Tests

```bash
npm test              # Run all tests once
npm run test:watch    # Watch mode — re-runs on file save
npm run test:coverage # Generate a coverage report in /coverage
```

Tests are co-located with the modules they test (`*.test.ts` next to the source file).

## Running the Notification Worker

The reminder queue worker is a **separate process** from the API server.
Run it in a second terminal during development:

```bash
npx tsx src/queues/reminder.worker.ts
```

In production, deploy it as a separate container.

## Project Structure

```
src/
├── config/         # Environment variable validation (fail fast on startup)
├── db/             # Prisma client singleton
├── modules/        # Feature modules — each has router, service, schema, tests
│   ├── events/
│   ├── reminders/
│   ├── notifications/
│   └── auth/
├── integrations/   # Third-party API clients + normalisers (one folder per platform)
│   ├── ticketmaster/
│   ├── computicket/
│   └── quicket/
├── queues/         # BullMQ queue definition + worker
├── router/         # tRPC root router (combines all module routers)
├── types/          # Shared TypeScript types
└── server.ts       # Entry point — wires Fastify + tRPC

prisma/
└── schema.prisma   # Database schema — edit here, then run npm run db:migrate

tests/
├── globalSetup.ts  # Runs once before all test suites
└── setup.ts        # Runs before each test file (mocks, env vars)
```

## Adding a New Feature Module

1. Create `src/modules/<feature>/` with four files:
   - `<feature>.schema.ts`  — Zod input validation
   - `<feature>.service.ts` — Business logic
   - `<feature>.router.ts`  — tRPC routes (thin — call service, return result)
   - `<feature>.test.ts`    — Unit tests for the service
2. Register the new router in `src/router/index.ts`
