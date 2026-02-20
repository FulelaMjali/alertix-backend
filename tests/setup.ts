// tests/setup.ts
// Runs before each test FILE — use for mocks and env vars
import { vi } from "vitest";

// Set test environment variables before any module imports them
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/ticketalert_test";
process.env.REDIS_URL = "redis://localhost:6379";
process.env.CLERK_SECRET_KEY = "sk_test_dummy";

// Auto-mock heavy external clients so unit tests never make real network calls.
// Individual test files can override these with vi.mock() for more specific behaviour.
vi.mock("@/db/prisma", () => ({
  prisma: {
    event: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    reminder: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    user: { findUnique: vi.fn(), create: vi.fn() },
  },
}));

vi.mock("@/queues/reminder.queue", () => ({
  reminderQueue: {
    add: vi.fn().mockResolvedValue({ id: "mock-job-id" }),
    remove: vi.fn().mockResolvedValue(undefined),
  },
}));
