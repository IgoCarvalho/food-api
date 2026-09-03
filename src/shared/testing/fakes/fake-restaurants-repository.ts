import { createId } from "@paralleldrive/cuid2";
import type {
  CreateRestaurantData,
  RestaurantRow,
  RestaurantsRepository,
  UpdateRestaurantData,
} from "@/modules/restaurants/repositories/restaurants-repository";

export class FakeRestaurantsRepository implements RestaurantsRepository {
  readonly rows = new Map<string, RestaurantRow>();

  seed(restaurant: RestaurantRow): this {
    this.rows.set(restaurant.id, restaurant);
    return this;
  }

  findById(id: string): Promise<RestaurantRow | null> {
    return Promise.resolve(this.rows.get(id) ?? null);
  }

  findByManagerId(managerId: string): Promise<RestaurantRow | null> {
    const restaurant = [...this.rows.values()].find((row) => {
      return row.managerId === managerId;
    });

    return Promise.resolve(restaurant ?? null);
  }

  create(data: CreateRestaurantData): Promise<RestaurantRow> {
    const now = new Date().toISOString();
    const restaurant: RestaurantRow = {
      id: createId(),
      name: data.name,
      managerId: data.managerId,
      description: data.description ?? null,
      avatarUrl: data.avatarUrl ?? null,
      coverImageUrl: data.coverImageUrl ?? null,
      phone: data.phone ?? null,
      address: data.address ?? null,
      cuisineType: data.cuisineType ?? null,
      deliveryFee: data.deliveryFee ?? null,
      minimumOrder: data.minimumOrder ?? null,
      deliveryTimeMinutes: data.deliveryTimeMinutes ?? null,
      active: data.active ?? true,
      openingHours: data.openingHours ?? null,
      createdAt: now,
      updatedAt: now,
    };

    this.rows.set(restaurant.id, restaurant);
    return Promise.resolve(restaurant);
  }

  update(id: string, data: UpdateRestaurantData): Promise<void> {
    const current = this.rows.get(id);

    if (!current) {
      return Promise.resolve();
    }

    this.rows.set(id, {
      ...current,
      ...data,
      updatedAt: new Date().toISOString(),
    });
    return Promise.resolve();
  }
}
