import { createId } from "@paralleldrive/cuid2";
import { relations, sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { orderItems } from "./order-items";
import { restaurants } from "./restaurants";

export const products = sqliteTable("products", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  name: text().notNull(),
  description: text(),
  priceInCents: integer().notNull(),
  imageUrl: text(),
  category: text(),
  active: integer({ mode: "boolean" }).notNull().default(true),
  restaurantId: text()
    .notNull()
    .references(() => restaurants.id, {
      onDelete: "cascade",
    }),
  createdAt: text().notNull().default(sql`(datetime('now'))`),
  updatedAt: text().notNull().default(sql`(datetime('now'))`),
});

export const productsRelations = relations(products, ({ one, many }) => {
  return {
    restaurant: one(restaurants, {
      fields: [products.restaurantId],
      references: [restaurants.id],
      relationName: "product_restaurant",
    }),
    orderItems: many(orderItems),
  };
});
