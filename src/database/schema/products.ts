import { createId } from "@paralleldrive/cuid2";
import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { restaurants } from "./restaurants";

export const products = pgTable("products", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  name: text().notNull(),
  description: text(),
  priceInCents: integer().notNull(),
  restaurantId: text()
    .notNull()
    .references(() => restaurants.id, {
      onDelete: "cascade",
    }),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});
