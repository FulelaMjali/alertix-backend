// src/router/index.ts
// The root tRPC router — add new feature routers here.
// Every route is fully typed end-to-end with no manual type sharing needed.

import { initTRPC, TRPCError } from "@trpc/server";
import type { FastifyRequest } from "fastify";
import { z } from "zod";
import { eventsRouter } from "@/modules/events/events.router";
import { remindersRouter } from "@/modules/reminders/reminders.router";
import { notificationsRouter } from "@/modules/notifications/notifications.router";

// ── Context ───────────────────────────────────────────────────────────────────
// Built from the raw Fastify request — contains the verified Clerk user (if any)
export interface Context {
  userId?: string; // Clerk user ID, populated by auth middleware
  req: FastifyRequest;
}

export async function createContext(req: FastifyRequest): Promise<Context> {
  const userId = (req as any).userId as string | undefined;
  return { userId, req };
}

// ── tRPC init ─────────────────────────────────────────────────────────────────
const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

// Procedure that requires a logged-in user — throws 401 if not authenticated
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
  }
  return next({ ctx: { ...ctx, userId: ctx.userId } });
});

// ── Root router ───────────────────────────────────────────────────────────────
export const appRouter = router({
  events: eventsRouter,
  reminders: remindersRouter,
  notifications: notificationsRouter,
});

export type AppRouter = typeof appRouter;
