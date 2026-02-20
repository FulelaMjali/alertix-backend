// src/integrations/ticketmaster/ticketmaster.client.ts
import axios from "axios";
import { env } from "@/config/env";

const BASE_URL = "https://app.ticketmaster.com/discovery/v2";

const client = axios.create({
  baseURL: BASE_URL,
  params: { apikey: env.TICKETMASTER_API_KEY, locale: "*" },
  timeout: 10_000,
});

export async function fetchTicketmasterEvents(params: {
  keyword?: string;
  city?: string;
  startDateTime?: string;
  endDateTime?: string;
  page?: number;
  size?: number;
}) {
  const { data } = await client.get("/events.json", {
    params: { countryCode: "ZA", classificationName: "Music", ...params },
  });
  return data?._embedded?.events ?? [];
}

export async function fetchTicketmasterEventById(id: string) {
  const { data } = await client.get(`/events/${id}.json`);
  return data;
}
