import { createId } from "@paralleldrive/cuid2";
import { sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const authLinks = sqliteTable("auth_links", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  code: text().notNull().unique(),
  userId: text()
    .references(() => users.id)
    .notNull(),
  createdAt: text().notNull().default(sql`(datetime('now'))`),
});
