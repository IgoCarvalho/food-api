import { createId } from "@paralleldrive/cuid2";
import { relations, sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { orderItems } from "./order-items";
import { restaurants } from "./restaurants";
import { users } from "./users";

export const orderStatus = [
  "pending",
  "processing",
  "delivering",
  "delivered",
  "canceled",
] as const;

export const orders = sqliteTable("orders", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  customerId: text().references(() => users.id, { onDelete: "set null" }),
  restaurantId: text()
    .notNull()
    .references(() => restaurants.id, {
      onDelete: "cascade",
    }),

  status: text({ enum: orderStatus }).notNull().default("pending"),
  totalInCents: integer().notNull(),
  deliveryAddress: text(),
  notes: text(),
  paymentMethod: text(),
  createdAt: text().notNull().default(sql`(datetime('now'))`),
  updatedAt: text().notNull().default(sql`(datetime('now'))`),
});

export const ordersRelations = relations(orders, ({ one, many }) => {
  return {
    customer: one(users, {
      fields: [orders.customerId],
      references: [users.id],
      relationName: "order_customer",
    }),
    restaurant: one(restaurants, {
      fields: [orders.restaurantId],
      references: [restaurants.id],
      relationName: "order_restaurant",
    }),
    orderItems: many(orderItems),
  };
});
