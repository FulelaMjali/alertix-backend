// src/modules/events/events.test.ts
// Unit tests for the events service.
// Prisma is mocked in tests/setup.ts so no real DB connection is needed.

import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "@/db/prisma";
import { searchEvents, getEventById, getOnSaleSoon } from "./events.service";

// ── Fixtures ──────────────────────────────────────────────────────────────────

const mockEvent = {
  id: "cltest000000000001",
  ticketmasterId: "TM001",
  computicketId: null,
  quicketId: null,
  title: "Kendrick Lamar Live",
  artist: "Kendrick Lamar",
  genre: "Hip-Hop",
  description: null,
  imageUrl: null,
  venueName: "FNB Stadium",
  venueCity: "Johannesburg",
  venueAddress: null,
  venueLatitude: -26.238,
  venueLongitude: 27.982,
  eventDate: new Date("2026-04-02T20:00:00Z"),
  saleDate: new Date("2026-03-01T09:00:00Z"),
  presaleDate: null,
  ticketUrl: "https://www.ticketmaster.co.za/event/kendrick",
  platform: "TICKETMASTER" as const,
  priceMin: 65000,
  priceMax: 220000,
  lineupJson: ["Kendrick Lamar", "SZA"],
  status: "ACTIVE" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// ── Tests ──────────────────────────────────────────────────────────────────────

describe("events.service — searchEvents", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns a list of events matching the query", async () => {
    vi.mocked(prisma.event.findMany).mockResolvedValueOnce([mockEvent]);

    const results = await searchEvents({ query: "Kendrick", page: 1, limit: 20 });

    expect(prisma.event.findMany).toHaveBeenCalledOnce();
    expect(results).toHaveLength(1);
    expect(results[0].artist).toBe("Kendrick Lamar");
  });

  it("returns an empty array when no events match", async () => {
    vi.mocked(prisma.event.findMany).mockResolvedValueOnce([]);

    const results = await searchEvents({ query: "NonExistentArtist", page: 1, limit: 20 });

    expect(results).toEqual([]);
  });

  it("applies platform filter when provided", async () => {
    vi.mocked(prisma.event.findMany).mockResolvedValueOnce([mockEvent]);

    await searchEvents({ platform: "TICKETMASTER", page: 1, limit: 20 });

    expect(prisma.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ platform: "TICKETMASTER" }),
      })
    );
  });

  it("paginates correctly", async () => {
    vi.mocked(prisma.event.findMany).mockResolvedValueOnce([]);

    await searchEvents({ page: 3, limit: 10 });

    expect(prisma.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 20, take: 10 })
    );
  });
});

describe("events.service — getEventById", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the event when it exists", async () => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce(mockEvent as any);

    const event = await getEventById(mockEvent.id);

    expect(event).not.toBeNull();
    expect(event?.id).toBe(mockEvent.id);
  });

  it("returns null when the event does not exist", async () => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce(null);

    const event = await getEventById("nonexistent-id");

    expect(event).toBeNull();
  });
});

describe("events.service — getOnSaleSoon", () => {
  beforeEach(() => vi.clearAllMocks());

  it("fetches events with saleDate within the next 7 days", async () => {
    vi.mocked(prisma.event.findMany).mockResolvedValueOnce([mockEvent]);

    const events = await getOnSaleSoon();

    expect(prisma.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          saleDate: expect.objectContaining({ gte: expect.any(Date), lte: expect.any(Date) }),
        }),
        take: 10,
      })
    );
    expect(events).toHaveLength(1);
  });
});
