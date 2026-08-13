import { eq } from "drizzle-orm";
import type { AppDb } from "@/shared/database/client";
import { restaurants } from "@/shared/database/schema/restaurants";
import type {
  CreateRestaurantData,
  RestaurantRow,
  RestaurantsRepository,
  UpdateRestaurantData,
} from "../restaurants-repository";

export class SqliteRestaurantsRepository implements RestaurantsRepository {
  constructor(private readonly db: AppDb) {}

  async findById(id: string): Promise<RestaurantRow | null> {
    const restaurant = await this.db.query.restaurants.findFirst({
      where: (fields, { eq: equals }) => equals(fields.id, id),
    });

    return restaurant ?? null;
  }

  async findByManagerId(managerId: string): Promise<RestaurantRow | null> {
    const restaurant = await this.db.query.restaurants.findFirst({
      where: (fields, { eq: equals }) => equals(fields.managerId, managerId),
    });

    return restaurant ?? null;
  }

  async create(data: CreateRestaurantData): Promise<RestaurantRow> {
    const [restaurant] = await this.db
      .insert(restaurants)
      .values(data)
      .returning();

    if (!restaurant) {
      throw new Error("Failed to create restaurant.");
    }

    return restaurant;
  }

  async update(id: string, data: UpdateRestaurantData): Promise<void> {
    await this.db.update(restaurants).set(data).where(eq(restaurants.id, id));
  }
}
