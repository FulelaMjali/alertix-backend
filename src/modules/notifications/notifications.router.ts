// src/modules/notifications/notifications.router.ts
import { z } from "zod";
import { router, protectedProcedure } from "@/router/index";
import { prisma } from "@/db/prisma";

export const notificationsRouter = router({
  // Called by the app on startup to register/update the device push token
  registerToken: protectedProcedure
    .input(z.object({ token: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      await prisma.user.update({
        where: { clerkId: ctx.userId },
        data: { pushToken: input.token },
      });
      return { success: true };
    }),
});
