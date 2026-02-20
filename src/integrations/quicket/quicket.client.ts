// src/integrations/quicket/quicket.client.ts
import axios from "axios";
import { env } from "@/config/env";

const client = axios.create({
  baseURL: "https://api.quicket.co.za/api",
  headers: { Authorization: `Bearer ${env.QUICKET_API_KEY}` },
  timeout: 10_000,
});

export async function fetchQuicketEvents(params: { keyword?: string; page?: number }) {
  const { data } = await client.get("/events", { params });
  return data?.data ?? [];
}
