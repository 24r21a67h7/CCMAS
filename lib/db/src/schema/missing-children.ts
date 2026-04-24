import { pgTable, serial, text, real, timestamp, boolean } from "drizzle-orm/pg-core";

export const missingChildrenTable = pgTable("missing_children", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  age: real("age").notNull(),
  gender: text("gender").notNull(),
  photo: text("photo"),
  description: text("description").notNull(),
  dressDescription: text("dress_description").notNull(),
  lastSeenLocation: text("last_seen_location").notNull(),
  lastSeenCity: text("last_seen_city").notNull(),
  lastSeenState: text("last_seen_state").notNull(),
  lastSeenStateCode: text("last_seen_state_code").notNull(),
  lastSeenLat: real("last_seen_lat"),
  lastSeenLng: real("last_seen_lng"),
  reportedAt: timestamp("reported_at").notNull().defaultNow(),
  contactName: text("contact_name").notNull(),
  contactPhone: text("contact_phone").notNull(),
  officerBadgeNumber: text("officer_badge_number"),
  officerStation: text("officer_station"),
  officerPosition: text("officer_position"),
  status: text("status").notNull().default("Missing"),
  additionalInfo: text("additional_info"),
  resolutionNotes: text("resolution_notes"),
  aiReviewStatus: text("ai_review_status").default("Pending"),
  aiReviewNotes: text("ai_review_notes"),
  aiReviewedAt: timestamp("ai_reviewed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const caseLeadsTable = pgTable("case_leads", {
  id: text("id").primaryKey(),
  caseId: text("case_id").notNull().references(() => missingChildrenTable.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  location: text("location"),
  addedAt: timestamp("added_at").notNull().defaultNow(),
  broadcastedTo: text("broadcasted_to").array(),
});

export type MissingChildRow = typeof missingChildrenTable.$inferSelect;
export type MissingChildInsert = typeof missingChildrenTable.$inferInsert;
export type CaseLeadRow = typeof caseLeadsTable.$inferSelect;
export type CaseLeadInsert = typeof caseLeadsTable.$inferInsert;
