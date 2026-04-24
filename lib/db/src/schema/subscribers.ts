import { pgTable, text, real, timestamp, boolean, index } from "drizzle-orm/pg-core";

export const subscribersTable = pgTable(
  "alert_subscribers",
  {
    phone: text("phone").primaryKey(),
    name: text("name"),
    state: text("state").notNull(),
    stateCode: text("state_code").notNull(),
    city: text("city"),
    lat: real("lat"),
    lng: real("lng"),
    radiusKm: real("radius_km").notNull().default(50),
    optIn: boolean("opt_in").notNull().default(true),
    lastNotifiedAt: timestamp("last_notified_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    stateIdx: index("subscribers_state_idx").on(t.stateCode),
  }),
);

export const broadcastLogTable = pgTable("broadcast_log", {
  id: text("id").primaryKey(),
  caseId: text("case_id").notNull(),
  phone: text("phone").notNull(),
  status: text("status").notNull(),
  errorMessage: text("error_message"),
  sentAt: timestamp("sent_at").notNull().defaultNow(),
});

export type SubscriberRow = typeof subscribersTable.$inferSelect;
export type SubscriberInsert = typeof subscribersTable.$inferInsert;
export type BroadcastLogRow = typeof broadcastLogTable.$inferSelect;
