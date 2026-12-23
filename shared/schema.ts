import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  normalizedText: text("normalized_text").notNull(),
  neighborhood: text("neighborhood").notNull(),
  topicTags: jsonb("topic_tags").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  editedAt: timestamp("edited_at"),
  score: integer("score").default(0).notNull(),
  reports: integer("reports").default(0).notNull(),
  status: text("status", { enum: ["active", "removed"] }).default("active").notNull(),
});

export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").references(() => questions.id).notNull(),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
});

export const insertQuestionSchema = createInsertSchema(questions).pick({
  text: true,
  neighborhood: true,
}).extend({
  text: z.string().min(10, "Question must be at least 10 characters").max(240, "Question must be at most 240 characters"),
  neighborhood: z.string().min(1, "Please select a neighborhood"),
});

export const insertVoteSchema = createInsertSchema(votes).pick({
  questionId: true,
});

export const insertReportSchema = z.object({
  questionId: z.string(),
  reason: z.enum(["spam", "hate", "pii", "off-topic"]),
});

export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Question = typeof questions.$inferSelect;
export type Vote = typeof votes.$inferSelect;
export type Session = typeof sessions.$inferSelect;

export interface QuestionWithVotes extends Question {
  hasVoted?: boolean;
  trendingScore?: number;
}

export interface WordCloudToken {
  text: string;
  weight: number;
}

export interface WordCloudResponse {
  tokens: WordCloudToken[];
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor?: string;
  hasMore: boolean;
}
