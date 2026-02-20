// src/modules/events/events.service.ts
// Business logic for events lives here — NOT in the router.
// This separation means you can unit test the logic without
// spinning up an HTTP server.

import { prisma } from "@/db/prisma";
import type { SearchEventsInput } from "./events.schema";

export async function searchEvents(input: SearchEventsInput) {
  const { query, city, genre, platform, saleDateFrom, saleDateTo, page, limit } = input;

  const events = await prisma.event.findMany({
    where: {
      status: "ACTIVE",
      ...(query && {
        OR: [
          { artist: { contains: query, mode: "insensitive" } },
          { title: { contains: query, mode: "insensitive" } },
          { venueName: { contains: query, mode: "insensitive" } },
        ],
      }),
      ...(city && { venueCity: { contains: city, mode: "insensitive" } }),
      ...(genre && { genre: { contains: genre, mode: "insensitive" } }),
      ...(platform && { platform }),
      ...(saleDateFrom && { saleDate: { gte: new Date(saleDateFrom) } }),
      ...(saleDateTo && { saleDate: { lte: new Date(saleDateTo) } }),
    },
    orderBy: { saleDate: "asc" },
    skip: (page - 1) * limit,
    take: limit,
  });

  return events;
}

export async function getEventById(id: string) {
  const event = await prisma.event.findUnique({
    where: { id },
    include: { updates: { orderBy: { createdAt: "desc" }, take: 10 } },
  });
  return event;
}

export async function getOnSaleSoon() {
  const now = new Date();
  const sevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  return prisma.event.findMany({
    where: {
      status: "ACTIVE",
      saleDate: { gte: now, lte: sevenDays },
    },
    orderBy: { saleDate: "asc" },
    take: 10,
  });
}
