import { mysqlEnum, mysqlTable, text, timestamp, varchar, int, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Timer instances table - stores state for stopwatch and countdown timers
 * Each timer has a unique ID that can be shared via URL
 */
export const timers = mysqlTable("timers", {
  id: varchar("id", { length: 64 }).primaryKey(), // Unique shareable ID (e.g., UUID)
  type: mysqlEnum("type", ["stopwatch", "countdown"]).notNull(), // Timer type
  startedAt: timestamp("startedAt").notNull(), // When the timer started (server time)
  startValue: int("startValue").notNull(), // For stopwatch: 0, for countdown: milliseconds
  elapsedMs: int("elapsedMs").notNull().default(0), // Total elapsed time in milliseconds
  isPaused: boolean("isPaused").notNull().default(false), // Whether timer is paused
  pausedAt: timestamp("pausedAt"), // When it was paused (if paused)
  isMuted: boolean("isMuted").notNull().default(false), // For countdown: mute mode (no sound)
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type Timer = typeof timers.$inferSelect;
export type InsertTimer = typeof timers.$inferInsert;

