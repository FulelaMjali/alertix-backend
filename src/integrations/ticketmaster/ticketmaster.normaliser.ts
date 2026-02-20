// src/integrations/ticketmaster/ticketmaster.normaliser.ts
// Converts raw Ticketmaster API responses into our internal NormalisedEvent shape.
// If Ticketmaster changes their response structure, only this file needs updating.

import type { NormalisedEvent } from "@/types/event.types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normaliseTicketmasterEvent(raw: any): NormalisedEvent | null {
  try {
    const venue = raw._embedded?.venues?.[0];
    const attraction = raw._embedded?.attractions?.[0];
    const salesStart = raw.sales?.public?.startDateTime;
    const presaleStart = raw.sales?.presales?.[0]?.startDateTime;
    const priceRange = raw.priceRanges?.[0];
    const ticketUrl = raw.url;

    if (!salesStart || !ticketUrl || !venue) return null;

    const lineup: string[] = raw._embedded?.attractions?.map((a: any) => a.name) ?? [];

    return {
      externalId: raw.id,
      platform: "TICKETMASTER",
      title: raw.name,
      artist: attraction?.name ?? raw.name,
      genre: raw.classifications?.[0]?.genre?.name,
      description: raw.info,
      imageUrl: raw.images?.find((i: any) => i.ratio === "16_9" && i.width > 1000)?.url,
      venueName: venue.name,
      venueCity: venue.city?.name ?? "",
      venueAddress: venue.address?.line1,
      venueLatitude: parseFloat(venue.location?.latitude),
      venueLongitude: parseFloat(venue.location?.longitude),
      eventDate: new Date(raw.dates?.start?.dateTime),
      saleDate: new Date(salesStart),
      presaleDate: presaleStart ? new Date(presaleStart) : undefined,
      ticketUrl,
      priceMin: priceRange ? Math.round(priceRange.min * 100) : undefined,
      priceMax: priceRange ? Math.round(priceRange.max * 100) : undefined,
      lineup,
    };
  } catch {
    return null; // Malformed data — skip this event
  }
}
