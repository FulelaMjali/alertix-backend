// src/queues/reminder.queue.ts
// Defines the BullMQ queue. Jobs added here are stored in Redis
// and executed by the worker process (reminder.worker.ts).

import { Queue } from "bullmq";
import { env } from "@/config/env";
import type { ReminderWindow } from "@/types/event.types";

export interface ReminderJobData {
  reminderId: string;
  window: ReminderWindow;
}

// Named connection options — shared between queue and worker
export const redisConnection = {
  url: env.REDIS_URL,
};

export const reminderQueue = new Queue<ReminderJobData>("reminders", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,          // Retry up to 3 times on failure
    backoff: {
      type: "exponential",
      delay: 5000,        // First retry after 5s, then 10s, then 20s
    },
    removeOnComplete: 100, // Keep last 100 completed jobs for debugging
    removeOnFail: 500,     // Keep last 500 failed jobs
  },
});
