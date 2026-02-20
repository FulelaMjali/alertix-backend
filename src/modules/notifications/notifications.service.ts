// src/modules/notifications/notifications.service.ts
// Wraps the Expo Push SDK. All notification sends go through here
// so you have one place to add logging, retries, and error handling.

import Expo, { ExpoPushMessage, ExpoPushTicket } from "expo-server-sdk";
import { prisma } from "@/db/prisma";

const expo = new Expo();

export interface SendNotificationOptions {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, unknown>; // Deep-link data sent to the app
}

export async function sendPushNotification(opts: SendNotificationOptions): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: opts.userId } });

  if (!user?.pushToken) {
    console.warn(`No push token for user ${opts.userId} — skipping notification`);
    return;
  }

  if (!Expo.isExpoPushToken(user.pushToken)) {
    console.warn(`Invalid Expo push token for user ${opts.userId}: ${user.pushToken}`);
    return;
  }

  const message: ExpoPushMessage = {
    to: user.pushToken,
    title: opts.title,
    body: opts.body,
    data: opts.data,
    sound: "default",
    priority: "high",
    // channelId maps to an Android notification channel
    channelId: opts.data?.type === "SALE_LIVE" ? "sale-live" : "reminders",
  };

  const chunks = expo.chunkPushNotifications([message]);

  for (const chunk of chunks) {
    const tickets = await expo.sendPushNotificationsAsync(chunk);
    handleTicketErrors(tickets, opts.userId);
  }
}

function handleTicketErrors(tickets: ExpoPushTicket[], userId: string) {
  for (const ticket of tickets) {
    if (ticket.status === "error") {
      console.error(`Push error for user ${userId}:`, ticket.message, ticket.details);
      // TODO: If error is DeviceNotRegistered, clear the push token from the DB
    }
  }
}
