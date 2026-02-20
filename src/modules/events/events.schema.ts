// src/modules/events/events.schema.ts
// Zod schemas define the shape of data coming INTO the API.
// These are reused in both the router (for input validation)
// and in tests (to generate test fixtures).

import { z } from "zod";

export const searchEventsSchema = z.object({
  query: z.string().min(1).max(200).optional(),
  city: z.string().optional(),
  genre: z.string().optional(),
  platform: z.enum(["TICKETMASTER", "COMPUTICKET", "QUICKET"]).optional(),
  saleDateFrom: z.string().datetime().optional(),
  saleDateTo: z.string().datetime().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(20),
});

export const getEventSchema = z.object({
  id: z.string().cuid("Must be a valid event ID"),
});

export type SearchEventsInput = z.infer<typeof searchEventsSchema>;
export type GetEventInput = z.infer<typeof getEventSchema>;
