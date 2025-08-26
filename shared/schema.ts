import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sector: text("sector").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  investmentAmount: decimal("investment_amount", { precision: 15, scale: 2 }).notNull(),
  timeline: integer("timeline").notNull(), // in months
  expectedROI: decimal("expected_roi", { precision: 5, scale: 2 }).notNull(),
  status: text("status").notNull().default("active"),
  imageUrls: text("image_urls").array(),
  createdAt: varchar("created_at").notNull().default(sql`now()`),
});

export const investments = pgTable("investments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  investorName: text("investor_name"),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  createdAt: varchar("created_at").default(sql`now()`).notNull(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
}).extend({
  imageUrls: z.array(z.string().url()).optional(),
});

export const insertInvestmentSchema = createInsertSchema(investments).omit({
  id: true,
  createdAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertInvestment = z.infer<typeof insertInvestmentSchema>;
export type Investment = typeof investments.$inferSelect;

// Sector types for consistency
export const SECTORS = [
  "property",
  "it",
  "agriculture",
  "energy",
  "textile",
  "tourism"
] as const;

export type Sector = typeof SECTORS[number];