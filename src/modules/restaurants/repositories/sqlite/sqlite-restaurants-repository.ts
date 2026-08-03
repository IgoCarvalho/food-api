import { eq } from "drizzle-orm";
import { db } from "@/shared/database/client";
import { restaurants } from "@/shared/database/schema/restaurants";
import type {
  CreateRestaurantData,
  RestaurantRow,
  RestaurantsRepository,
  UpdateRestaurantData,
} from "../restaurants-repository";

export class SqliteRestaurantsRepository implements RestaurantsRepository {
  async findById(id: string): Promise<RestaurantRow | null> {
    const restaurant = await db.query.restaurants.findFirst({
      where: (fields, { eq }) => eq(fields.id, id),
    });

    return restaurant ?? null;
  }

  async findByManagerId(managerId: string): Promise<RestaurantRow | null> {
    const restaurant = await db.query.restaurants.findFirst({
      where: (fields, { eq }) => eq(fields.managerId, managerId),
    });

    return restaurant ?? null;
  }

  async create(data: CreateRestaurantData): Promise<RestaurantRow> {
    const [restaurant] = await db.insert(restaurants).values(data).returning();

    if (!restaurant) {
      throw new Error("Failed to create restaurant.");
    }

    return restaurant;
  }

  async update(id: string, data: UpdateRestaurantData): Promise<void> {
    await db.update(restaurants).set(data).where(eq(restaurants.id, id));
  }
}
