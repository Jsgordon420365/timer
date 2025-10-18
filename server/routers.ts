import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createTimer, getTimer, updateTimer, deleteTimer } from "./db";
import { randomUUID } from "crypto";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  timer: router({
    /**
     * Create a new timer (stopwatch or countdown)
     */
    create: publicProcedure
      .input(
        z.object({
          type: z.enum(["stopwatch", "countdown"]),
          startValue: z.number().int().min(0), // 0 for stopwatch, milliseconds for countdown
          isMuted: z.boolean().optional().default(false), // For countdown timers
        })
      )
      .mutation(async ({ input }) => {
        const timerId = randomUUID();
        const now = new Date();

        const timer = await createTimer({
          id: timerId,
          type: input.type,
          startedAt: now,
          startValue: input.startValue,
          elapsedMs: 0,
          isPaused: false,
          isMuted: input.isMuted,
        });

        return timer;
      }),

    /**
     * Get timer state by ID
     */
    get: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        return getTimer(input.id);
      }),

    /**
     * Update timer state (pause, resume, update elapsed time)
     */
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          isPaused: z.boolean().optional(),
          elapsedMs: z.number().int().optional(),
          isMuted: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return updateTimer(id, updates);
      }),

    /**
     * Delete timer
     */
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input }) => {
        await deleteTimer(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

