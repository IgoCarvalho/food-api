import { db } from "@/database/client";
import { RestaurantNotFoundError } from "@/errors/restaurant-not-found-error";
import { UserIsNotAManagerError } from "@/errors/user-is-not-a-manager-error";

interface GetManagedRestaurantParams {
  restaurantId?: string;
}

export class GetManagedRestaurantUseCase {
  async execute({ restaurantId }: GetManagedRestaurantParams) {
    if (!restaurantId) {
      throw new UserIsNotAManagerError();
    }

    const managedRestaurant = await db.query.restaurants.findFirst({
      where: (fields, { eq }) => eq(fields.id, restaurantId),
    });

    if (!managedRestaurant) {
      throw new RestaurantNotFoundError();
    }

    return managedRestaurant;
  }
}
