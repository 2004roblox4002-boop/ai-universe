import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aiModels = pgTable("ai_models", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  company: text("company").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  releaseYear: integer("release_year").notNull(),
  website: text("website").notNull(),
  logoEmoji: text("logo_emoji").notNull(),
  tags: text("tags").array().notNull().default([]),
  isOpenSource: boolean("is_open_source").notNull().default(false),
  isFree: boolean("is_free").notNull().default(false),
});

export const insertAiModelSchema = createInsertSchema(aiModels).omit({ id: true });
export type InsertAiModel = z.infer<typeof insertAiModelSchema>;
export type AiModel = typeof aiModels.$inferSelect;
