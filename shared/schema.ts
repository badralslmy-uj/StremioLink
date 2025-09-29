import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const addons = pgTable("addons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  url: text("url").notNull(),
  status: text("status", { enum: ["active", "error", "disabled"] }).notNull().default("active"),
  manifestData: jsonb("manifest_data"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  corsMode: text("cors_mode", { enum: ["all", "custom"] }).notNull().default("custom"),
  allowedOrigins: text("allowed_origins").array(),
  serverPort: integer("server_port").notNull().default(3001),
  requestTimeout: integer("request_timeout").notNull().default(30000),
  maxConcurrentRequests: integer("max_concurrent_requests").notNull().default(100),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  episodeId: text("episode_id").notNull(),
  type: text("type", { enum: ["streams", "subtitles"] }).notNull(),
  status: text("status", { enum: ["processing", "completed", "error"] }).notNull().default("processing"),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  responseData: jsonb("response_data"),
});

export const insertAddonSchema = createInsertSchema(addons).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  updatedAt: true,
});

export const insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  startTime: true,
  endTime: true,
});

export type InsertAddon = z.infer<typeof insertAddonSchema>;
export type Addon = typeof addons.$inferSelect;

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requests.$inferSelect;

// API Response types
export type StreamResponse = {
  success: boolean;
  streams: Array<{
    title: string;
    url: string;
    quality: string;
    size: string;
    addon: string;
  }>;
  meta: {
    episodeId: string;
    timestamp: string;
  };
};

export type SubtitleResponse = {
  success: boolean;
  subtitles: Array<{
    language: string;
    label: string;
    url: string;
  }>;
  meta: {
    episodeId: string;
    timestamp: string;
  };
};

export type SystemStats = {
  totalRequests: number;
  avgResponseTime: number;
  activeRequests: number;
  uptime: string;
  cpu: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  disk: {
    used: number;
    total: number;
    percentage: number;
  };
};
