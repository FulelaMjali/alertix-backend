// src/modules/auth/auth.middleware.ts
// Verifies the Clerk JWT on every request and attaches the userId to the request.
// The tRPC context then reads request.userId to populate ctx.userId.

import type { FastifyInstance } from "fastify";
import { clerkClient } from "@clerk/clerk-sdk-node";

export async function registerAuthMiddleware(app: FastifyInstance) {
  app.addHook("onRequest", async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) return; // No token — continue as anonymous

    try {
      const token = authHeader.slice(7);
      const { sub } = await clerkClient.verifyToken(token);
      (request as any).userId = sub; // Attach Clerk user ID to the request
    } catch {
      // Invalid token — don't attach userId (protectedProcedure will throw 401)
    }
  });
}
