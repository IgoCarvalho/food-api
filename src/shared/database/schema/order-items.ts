import { createId } from "@paralleldrive/cuid2";
import { relations, sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { orders } from "./orders";
import { products } from "./products";

export const orderItems = sqliteTable("order_items", {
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
  createdAt: text().notNull().default(sql`(datetime('now'))`),
  updatedAt: text().notNull().default(sql`(datetime('now'))`),
});

export const orderItemsRelations = relations(orderItems, ({ one }) => {
  return {
    order: one(orders, {
      fields: [orderItems.orderId],
      references: [orders.id],
      relationName: "order_item_order",
    }),
    product: one(products, {
      fields: [orderItems.productId],
      references: [products.id],
      relationName: "order_item_product",
    }),
  };
});
