// src/integrations/quicket/quicket.normaliser.ts
import type { NormalisedEvent } from "@/types/event.types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normaliseQuicketEvent(raw: any): NormalisedEvent | null {
  try {
    if (!raw.StartSaleDate || !raw.Url) return null;
    return {
      externalId: String(raw.Id),
      platform: "QUICKET",
      title: raw.Name,
      artist: raw.Name, // Quicket doesn't have a separate artist field
      genre: raw.Category,
      imageUrl: raw.BannerImageUrl,
      venueName: raw.VenueName ?? "TBC",
      venueCity: raw.City ?? "",
      eventDate: new Date(raw.StartDate),
      saleDate: new Date(raw.StartSaleDate),
      ticketUrl: raw.Url,
      priceMin: raw.MinPrice ? Math.round(raw.MinPrice * 100) : undefined,
      priceMax: raw.MaxPrice ? Math.round(raw.MaxPrice * 100) : undefined,
      lineup: [],
    };
  } catch {
    return null;
  }
}
