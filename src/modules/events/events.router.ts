// src/modules/events/events.router.ts
// Thin routing layer — validates inputs, calls the service, returns results.
// No business logic here.

import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure } from "@/router/index";
import { searchEventsSchema, getEventSchema } from "./events.schema";
import { searchEvents, getEventById, getOnSaleSoon } from "./events.service";

export const eventsRouter = router({
  // GET /events/search?query=...
  search: publicProcedure
    .input(searchEventsSchema)
    .query(async ({ input }) => {
      return searchEvents(input);
    }),

  // GET /events/onSaleSoon
  onSaleSoon: publicProcedure.query(async () => {
    return getOnSaleSoon();
  }),

  // GET /events/:id
  byId: publicProcedure
    .input(getEventSchema)
    .query(async ({ input }) => {
      const event = await getEventById(input.id);
      if (!event) {
        throw new TRPCError({ code: "NOT_FOUND", message: `Event ${input.id} not found` });
      }
      return event;
    }),
});
