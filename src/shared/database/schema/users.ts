import { createId } from "@paralleldrive/cuid2";
import { relations, sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { orders } from "./orders";
import { restaurants } from "./restaurants";

export const userRole = ["manager", "customer"] as const;

export const users = sqliteTable("users", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  fullname: text().notNull(),
  password: text().notNull(),
  username: text().notNull().unique(),
  email: text(),
  phone: text(),
  role: text({ enum: userRole }).default("customer").notNull(),
  createdAt: text().notNull().default(sql`(datetime('now'))`),
  updatedAt: text().notNull().default(sql`(datetime('now'))`),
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
