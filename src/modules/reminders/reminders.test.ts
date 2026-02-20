// src/modules/reminders/reminders.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { TRPCError } from "@trpc/server";
import { prisma } from "@/db/prisma";
import { reminderQueue } from "@/queues/reminder.queue";
import { createReminder, deleteReminder } from "./reminders.service";

const FUTURE_DATE = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
const PAST_DATE   = new Date(Date.now() - 60 * 1000);
const USER_ID     = "user_clerk_123";
const EVENT_ID    = "cltest000000000001";

const mockEvent = {
  id: EVENT_ID,
  artist: "Massive Attack",
  saleDate: FUTURE_DATE,
  status: "ACTIVE",
};

const mockReminder = {
  id: "clreminder00000001",
  userId: USER_ID,
  eventId: EVENT_ID,
  windows: ["FIVE_MIN", "ONE_HOUR"],
  status: "ACTIVE",
  outcome: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("reminders.service — createReminder", () => {
  beforeEach(() => vi.clearAllMocks());

  it("creates a reminder and schedules jobs for future windows", async () => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce(mockEvent as any);
    vi.mocked(prisma.reminder.upsert).mockResolvedValueOnce(mockReminder as any);

    const result = await createReminder(USER_ID, {
      eventId: EVENT_ID,
      windows: ["FIVE_MIN", "ONE_HOUR"],
    });

    expect(prisma.reminder.upsert).toHaveBeenCalledOnce();
    // Queue should be called once per window (2 windows both in future)
    expect(reminderQueue.add).toHaveBeenCalledTimes(2);
    expect(result.id).toBe(mockReminder.id);
  });

  it("throws NOT_FOUND when the event does not exist", async () => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce(null);

    await expect(
      createReminder(USER_ID, { eventId: "bad-id", windows: ["FIVE_MIN"] })
    ).rejects.toThrow(TRPCError);
  });

  it("throws BAD_REQUEST when the sale date has already passed", async () => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce({
      ...mockEvent,
      saleDate: PAST_DATE,
    } as any);

    await expect(
      createReminder(USER_ID, { eventId: EVENT_ID, windows: ["FIVE_MIN"] })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

describe("reminders.service — deleteReminder", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deletes the reminder and removes queued jobs", async () => {
    vi.mocked(prisma.reminder.findUnique).mockResolvedValueOnce(mockReminder as any);
    vi.mocked(prisma.reminder.delete).mockResolvedValueOnce(mockReminder as any);

    await deleteReminder(USER_ID, mockReminder.id);

    expect(reminderQueue.remove).toHaveBeenCalledWith(mockReminder.id);
    expect(prisma.reminder.delete).toHaveBeenCalledWith({ where: { id: mockReminder.id } });
  });

  it("throws NOT_FOUND when reminder belongs to a different user", async () => {
    vi.mocked(prisma.reminder.findUnique).mockResolvedValueOnce({
      ...mockReminder,
      userId: "other_user",
    } as any);

    await expect(deleteReminder(USER_ID, mockReminder.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});
