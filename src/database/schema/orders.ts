import { createId } from "@paralleldrive/cuid2";
import { relations } from "drizzle-orm";
import { integer, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { orderItems } from "./order-items";
import { restaurants } from "./restaurants";
import { users } from "./users";

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "processing",
  "delivering",
  "delivered",
  "canceled",
]);

export const orders = pgTable("orders", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  customerId: text().references(() => users.id, { onDelete: "set null" }),
  restaurantId: text()
    .notNull()
    .references(() => restaurants.id, {
      onDelete: "cascade",
    }),

  status: orderStatusEnum().notNull().default("pending"),
  totalInCents: integer().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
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
