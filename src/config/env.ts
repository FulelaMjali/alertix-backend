// src/config/env.ts
// All environment variables are validated here at startup using Zod.
// If a required variable is missing, the server refuses to start with a clear error.
// This prevents silent failures from undefined env vars deep in the application.

import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("4000").transform(Number),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
  REDIS_URL: z.string().url("REDIS_URL must be a valid URL"),

  CLERK_SECRET_KEY: z.string().min(1, "CLERK_SECRET_KEY is required"),

  TICKETMASTER_API_KEY: z.string().min(1, "TICKETMASTER_API_KEY is required"),
  QUICKET_API_KEY: z.string().min(1, "QUICKET_API_KEY is required"),

  EXPO_ACCESS_TOKEN: z.string().min(1, "EXPO_ACCESS_TOKEN is required"),
  SENTRY_DSN: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌  Invalid environment variables:\n");
  parsed.error.issues.forEach((issue) => {
    console.error(`  ${issue.path.join(".")}: ${issue.message}`);
  });
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
