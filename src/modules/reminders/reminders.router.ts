// src/modules/reminders/reminders.router.ts
import { router, protectedProcedure } from "@/router/index";
import { createReminderSchema, updateReminderSchema, deleteReminderSchema } from "./reminders.schema";
import { getUserReminders, createReminder, updateReminder, deleteReminder } from "./reminders.service";

export const remindersRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return getUserReminders(ctx.userId);
  }),

  create: protectedProcedure
    .input(createReminderSchema)
    .mutation(async ({ ctx, input }) => {
      return createReminder(ctx.userId, input);
    }),

  update: protectedProcedure
    .input(updateReminderSchema)
    .mutation(async ({ ctx, input }) => {
      return updateReminder(ctx.userId, input);
    }),

  delete: protectedProcedure
    .input(deleteReminderSchema)
    .mutation(async ({ ctx, input }) => {
      return deleteReminder(ctx.userId, input.id);
    }),
});
