import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const sessions = sqliteTable(
  "sessions",
  {
    id: text()
      .$defaultFn(() => createId())
      .primaryKey(),
    userId: text()
      .references(() => users.id)
      .notNull(),
    restaurantId: text(),
    expiresAt: text().notNull(),
    revokedAt: text(),
    createdAt: text().notNull().default(sql`(datetime('now'))`),
  },
  (table) => [
    index("sessions_user_id_idx").on(table.userId),
    index("sessions_revoked_at_idx").on(table.revokedAt),
  ]
);
