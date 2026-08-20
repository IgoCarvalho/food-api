import { createId } from "@paralleldrive/cuid2";
import { relations, sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { orders } from "./orders";
import { products } from "./products";
import { users } from "./users";

export const cuisineTypes = [
  "pizza",
  "burgers",
  "japanese",
  "brazilian",
  "drinks",
  "desserts",
  "mexican",
  "healthy",
] as const;

export type CuisineType = (typeof cuisineTypes)[number];

export const restaurants = sqliteTable("restaurants", {
  id: text()
    .$defaultFn(() => createId())
    .primaryKey(),
  name: text().notNull(),
  managerId: text()
    .references(() => users.id, { onDelete: "set null" })
    .unique(),
  description: text(),
  avatarUrl: text(),
  coverImageUrl: text(),
  phone: text(),
  address: text(),
  cuisineType: text({ enum: cuisineTypes }),
  deliveryFee: integer(),
  minimumOrder: integer(),
  deliveryTimeMinutes: integer(),
  active: integer({ mode: "boolean" }).notNull().default(true),
  openingHours: text(),
  createdAt: text().notNull().default(sql`(datetime('now'))`),
  updatedAt: text().notNull().default(sql`(datetime('now'))`),
});

export const restaurantRelations = relations(restaurants, ({ one, many }) => ({
  manager: one(users, {
    fields: [restaurants.managerId],
    references: [users.id],
    relationName: "restaurant_manager",
  }),
  orders: many(orders),
  products: many(products),
}));
