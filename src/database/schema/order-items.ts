import { createId } from "@paralleldrive/cuid2";
import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { orders } from "./orders";
import { products } from "./products";

export const orderItems = pgTable("order_items", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  orderId: text()
    .notNull()
    .references(() => orders.id, {
      onDelete: "cascade",
    }),
  productId: text().references(() => products.id, { onDelete: "set null" }),
  priceInCents: integer().notNull(),
  quantity: integer().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});
