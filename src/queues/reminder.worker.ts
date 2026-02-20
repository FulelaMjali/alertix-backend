// src/queues/reminder.worker.ts
// The worker picks up jobs from the queue and fires push notifications.
// Run this as a separate process: `tsx src/queues/reminder.worker.ts`
// In production, deploy it as a separate container from the API server.

import { Worker } from "bullmq";
import { prisma } from "@/db/prisma";
import { sendPushNotification } from "@/modules/notifications/notifications.service";
import { redisConnection, type ReminderJobData } from "./reminder.queue";

const WINDOW_LABELS: Record<string, string> = {
  ONE_WEEK:    "1 week",
  ONE_DAY:     "24 hours",
  THREE_HOURS: "3 hours",
  ONE_HOUR:    "1 hour",
  FIFTEEN_MIN: "15 minutes",
  TEN_MIN:     "10 minutes",
  FIVE_MIN:    "5 minutes",
};

const worker = new Worker<ReminderJobData>(
  "reminders",
  async (job) => {
    const { reminderId, window } = job.data;

    // Fetch reminder with event and user details
    const reminder = await prisma.reminder.findUnique({
      where: { id: reminderId },
      include: { event: true, user: true },
    });

    if (!reminder || reminder.status !== "ACTIVE") {
      console.log(`Skipping job — reminder ${reminderId} is not active`);
      return;
    }

    const isSaleLive = window === "FIVE_MIN" || window === "TEN_MIN";
    const label = WINDOW_LABELS[window] ?? window;

    await sendPushNotification({
      userId: reminder.userId,
      title: isSaleLive
        ? `🎟 Tickets on sale in ${label}!`
        : `🔔 Reminder: ${reminder.event.artist}`,
      body: isSaleLive
        ? `${reminder.event.artist} · ${reminder.event.platform} — tap to buy now`
        : `Sale opens in ${label} on ${reminder.event.platform}`,
      data: {
        type: isSaleLive ? "SALE_LIVE" : "REMINDER",
        eventId: reminder.eventId,
        ticketUrl: reminder.event.ticketUrl,
        window,
      },
    });

    console.log(`✅ Sent ${window} notification for reminder ${reminderId}`);
  },
  { connection: redisConnection, concurrency: 20 }
);

worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err.message);
});

console.log("🚀 Reminder worker started");
