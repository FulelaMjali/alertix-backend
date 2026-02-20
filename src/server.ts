// src/server.ts
// Entry point — wires together Fastify, tRPC, and middleware.
// Keep this file thin. All business logic lives in modules.

import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { fastifyTRPCPlugin } from "@trpc/server/adapters/fastify";
import { env } from "@/config/env";
import { appRouter, createContext } from "@/router/index";
import { registerAuthMiddleware } from "@/modules/auth/auth.middleware";

async function bootstrap() {
  const app = Fastify({ logger: env.NODE_ENV !== "test" });

  // Security headers
  await app.register(helmet);

  // CORS — allow requests from the Expo dev server and production web app
  await app.register(cors, {
    origin:
      env.NODE_ENV === "production"
        ? ["https://app.ticketalert.co.za"]
        : true, // Allow all origins in development
  });

  // Attach userId to requests from Clerk JWTs
  await registerAuthMiddleware(app);

  // Mount the tRPC router at /trpc
  await app.register(fastifyTRPCPlugin, {
    prefix: "/trpc",
    trpcOptions: { router: appRouter, createContext },
  });

  // Health check — used by load balancers and Docker health checks
  app.get("/health", async () => ({ status: "ok", timestamp: new Date().toISOString() }));

  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  console.log(`🚀 TicketAlert API running on port ${env.PORT}`);
}

bootstrap().catch((err) => {
  console.error("Fatal error during startup:", err);
  process.exit(1);
});
