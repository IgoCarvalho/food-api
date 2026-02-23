import { createId } from "@paralleldrive/cuid2";
import { relations } from "drizzle-orm";
import { pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { orders } from "./orders";
import { restaurants } from "./restaurants";

export const userRoleEnum = pgEnum("user_role", ["manager", "customer"]);

export const users = pgTable("users", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  phone: text(),
  role: userRoleEnum().default("customer").notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});

export const usersRelations = relations(users, ({ one, many }) => {
  return {
    managedRestaurant: one(restaurants, {
      fields: [users.id],
      references: [restaurants.managerId],
      relationName: "managed_restaurant",
    }),
    orders: many(orders),
  };
});
