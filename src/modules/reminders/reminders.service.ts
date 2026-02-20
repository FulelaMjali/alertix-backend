// src/modules/reminders/reminders.service.ts
import { TRPCError } from "@trpc/server";
import { prisma } from "@/db/prisma";
import { reminderQueue } from "@/queues/reminder.queue";
import { REMINDER_OFFSETS_MS, type ReminderWindow } from "@/types/event.types";
import type { CreateReminderInput, UpdateReminderInput } from "./reminders.schema";

export async function getUserReminders(userId: string) {
  return prisma.reminder.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { event: { saleDate: "asc" } },
  });
}

export async function createReminder(userId: string, input: CreateReminderInput) {
  const event = await prisma.event.findUnique({ where: { id: input.eventId } });
  if (!event) throw new TRPCError({ code: "NOT_FOUND", message: "Event not found" });
  if (event.saleDate < new Date()) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Sale date has already passed" });
  }

  // Upsert so re-creating a reminder just updates the windows
  const reminder = await prisma.reminder.upsert({
    where: { userId_eventId: { userId, eventId: input.eventId } },
    update: { windows: input.windows, status: "ACTIVE" },
    create: { userId, eventId: input.eventId, windows: input.windows },
  });

  // Schedule a BullMQ job for each alert window
  await scheduleReminderJobs(reminder.id, event.saleDate, input.windows as ReminderWindow[]);

  return reminder;
}

export async function updateReminder(userId: string, input: UpdateReminderInput) {
  const reminder = await prisma.reminder.findUnique({ where: { id: input.id } });
  if (!reminder || reminder.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Reminder not found" });
  }

  return prisma.reminder.update({
    where: { id: input.id },
    data: {
      ...(input.windows && { windows: input.windows }),
      ...(input.status && { status: input.status }),
      ...(input.outcome && { outcome: input.outcome }),
    },
  });
}

export async function deleteReminder(userId: string, reminderId: string) {
  const reminder = await prisma.reminder.findUnique({ where: { id: reminderId } });
  if (!reminder || reminder.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Reminder not found" });
  }

  // Remove all queued jobs for this reminder
  await reminderQueue.remove(reminderId);
  return prisma.reminder.delete({ where: { id: reminderId } });
}

// ── Internals ─────────────────────────────────────────────────────────────────

async function scheduleReminderJobs(
  reminderId: string,
  saleDate: Date,
  windows: ReminderWindow[]
) {
  const now = Date.now();
  const saleDateMs = saleDate.getTime();

  for (const window of windows) {
    const fireAt = saleDateMs - REMINDER_OFFSETS_MS[window];
    const delay = fireAt - now;

    // Only schedule jobs that haven't already passed
    if (delay > 0) {
      await reminderQueue.add(
        `reminder:${reminderId}:${window}`,
        { reminderId, window },
        { delay, jobId: `${reminderId}:${window}`, removeOnComplete: true }
      );
    }
  }
}
