// src/types/event.types.ts
// The canonical Event shape used internally — all platform normalisers
// must convert their raw API responses into this type.

export type Platform = "TICKETMASTER" | "COMPUTICKET" | "QUICKET";

export interface NormalisedEvent {
  externalId: string;        // ID from the source platform
  platform: Platform;
  title: string;
  artist: string;
  genre?: string;
  description?: string;
  imageUrl?: string;
  venueName: string;
  venueCity: string;
  venueAddress?: string;
  venueLatitude?: number;
  venueLongitude?: number;
  eventDate: Date;
  saleDate: Date;
  presaleDate?: Date;
  ticketUrl: string;
  priceMin?: number;         // In rands
  priceMax?: number;
  lineup: string[];          // Headliner first, supports after
}

export type ReminderWindow =
  | "ONE_WEEK"
  | "ONE_DAY"
  | "THREE_HOURS"
  | "ONE_HOUR"
  | "FIFTEEN_MIN"
  | "TEN_MIN"
  | "FIVE_MIN";

// How many milliseconds before saleDate each window fires
export const REMINDER_OFFSETS_MS: Record<ReminderWindow, number> = {
  ONE_WEEK:     7 * 24 * 60 * 60 * 1000,
  ONE_DAY:      24 * 60 * 60 * 1000,
  THREE_HOURS:  3 * 60 * 60 * 1000,
  ONE_HOUR:     60 * 60 * 1000,
  FIFTEEN_MIN:  15 * 60 * 1000,
  TEN_MIN:      10 * 60 * 1000,
  FIVE_MIN:     5 * 60 * 1000,
};
