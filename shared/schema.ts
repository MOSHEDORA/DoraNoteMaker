import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  sourceType: text("source_type").notNull(), // 'youtube', 'website', 'pdf'
  sourceUrl: text("source_url"),
  content: jsonb("content").notNull(), // structured note content
  keyPoints: jsonb("key_points").notNull(), // array of key points
  summary: text("summary").notNull(),
  concepts: jsonb("concepts").notNull(), // array of important concepts
  nextSteps: jsonb("next_steps").notNull(), // array of action items
  stats: jsonb("stats").notNull(), // reading time, complexity, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNoteSchema = createInsertSchema(notes).pick({
  title: true,
  sourceType: true,
  sourceUrl: true,
  content: true,
  keyPoints: true,
  summary: true,
  concepts: true,
  nextSteps: true,
  stats: true,
});

export type InsertNote = z.infer<typeof insertNoteSchema>;
export type Note = typeof notes.$inferSelect;

// Content processing request schemas
export const youtubeProcessSchema = z.object({
  url: z.string().url().includes("youtube.com").or(z.string().url().includes("youtu.be")),
});

export const websiteProcessSchema = z.object({
  url: z.string().url(),
});

export const pdfProcessSchema = z.object({
  filename: z.string(),
});

export type YoutubeProcessRequest = z.infer<typeof youtubeProcessSchema>;
export type WebsiteProcessRequest = z.infer<typeof websiteProcessSchema>;
export type PdfProcessRequest = z.infer<typeof pdfProcessSchema>;
