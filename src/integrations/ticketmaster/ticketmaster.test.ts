// src/integrations/ticketmaster/ticketmaster.test.ts
import { describe, it, expect } from "vitest";
import { normaliseTicketmasterEvent } from "./ticketmaster.normaliser";

// A minimal valid Ticketmaster API response
const rawEvent = {
  id: "TM001",
  name: "Kendrick Lamar Live",
  url: "https://ticketmaster.co.za/event/kendrick",
  info: "An unmissable night.",
  dates: { start: { dateTime: "2026-04-02T20:00:00Z" } },
  sales: {
    public: { startDateTime: "2026-03-01T09:00:00Z" },
    presales: [{ startDateTime: "2026-02-25T09:00:00Z" }],
  },
  priceRanges: [{ min: 650, max: 2200 }],
  classifications: [{ genre: { name: "Hip-Hop" } }],
  images: [{ ratio: "16_9", url: "https://s1.ticketm.net/dam/a/abc.jpg", width: 1024 }],
  _embedded: {
    venues: [{ name: "FNB Stadium", city: { name: "Johannesburg" }, address: { line1: "Nasrec Road" }, location: { latitude: "-26.238", longitude: "27.982" } }],
    attractions: [{ name: "Kendrick Lamar" }, { name: "SZA" }],
  },
};

describe("ticketmaster.normaliser", () => {
  it("correctly maps all fields from a valid response", () => {
    const result = normaliseTicketmasterEvent(rawEvent);

    expect(result).not.toBeNull();
    expect(result?.externalId).toBe("TM001");
    expect(result?.platform).toBe("TICKETMASTER");
    expect(result?.artist).toBe("Kendrick Lamar");
    expect(result?.venueName).toBe("FNB Stadium");
    expect(result?.venueCity).toBe("Johannesburg");
    expect(result?.priceMin).toBe(65000); // 650 * 100
    expect(result?.priceMax).toBe(220000); // 2200 * 100
    expect(result?.lineup).toEqual(["Kendrick Lamar", "SZA"]);
    expect(result?.presaleDate).toBeInstanceOf(Date);
  });

  it("returns null when salesStart is missing", () => {
    const broken = { ...rawEvent, sales: {} };
    expect(normaliseTicketmasterEvent(broken)).toBeNull();
  });

  it("returns null when venue is missing", () => {
    const broken = { ...rawEvent, _embedded: { ...rawEvent._embedded, venues: [] } };
    expect(normaliseTicketmasterEvent(broken)).toBeNull();
  });

  it("returns null when ticketUrl is missing", () => {
    const { url: _, ...broken } = rawEvent;
    expect(normaliseTicketmasterEvent(broken)).toBeNull();
  });
});
