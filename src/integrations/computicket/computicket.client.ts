// src/integrations/computicket/computicket.client.ts
// ⚠️  Computicket does not have a public API.
// This module is a placeholder for either:
//   a) A formal data partnership API (preferred — pursue before production)
//   b) A rate-limited scrape layer for development/testing only
//
// DO NOT use scraping in production without legal sign-off.

export async function fetchComputicketEvents(_params: { keyword?: string }) {
  console.warn("Computicket integration not yet implemented — returning empty array");
  return [];
}
