// src/modules/reminders/reminders.schema.ts
import { z } from "zod";

const reminderWindowSchema = z.enum([
  "ONE_WEEK", "ONE_DAY", "THREE_HOURS", "ONE_HOUR", "FIFTEEN_MIN", "TEN_MIN", "FIVE_MIN",
]);

export const createReminderSchema = z.object({
  eventId: z.string().cuid(),
  windows: z.array(reminderWindowSchema).min(1, "Select at least one alert window"),
});

export const updateReminderSchema = z.object({
  id: z.string().cuid(),
  windows: z.array(reminderWindowSchema).min(1).optional(),
  status: z.enum(["ACTIVE", "PAUSED"]).optional(),
  outcome: z.enum(["GOT_TICKETS", "MISSED", "SOLD_OUT"]).optional(),
});

export const deleteReminderSchema = z.object({
  id: z.string().cuid(),
});

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
