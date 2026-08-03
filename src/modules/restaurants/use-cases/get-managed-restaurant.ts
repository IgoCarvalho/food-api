import { RestaurantNotFoundError } from "../errors/restaurant-not-found-error";
import { UserIsNotAManagerError } from "../errors/user-is-not-a-manager-error";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";

interface GetManagedRestaurantParams {
  restaurantId?: string;
}

export class GetManagedRestaurantUseCase {
  private readonly restaurantsRepository: RestaurantsRepository;

  constructor(restaurantsRepository: RestaurantsRepository) {
    this.restaurantsRepository = restaurantsRepository;
  }

  async execute({ restaurantId }: GetManagedRestaurantParams) {
    if (!restaurantId) {
      throw new UserIsNotAManagerError();
    }

    const managedRestaurant =
      await this.restaurantsRepository.findById(restaurantId);

    if (!managedRestaurant) {
      throw new RestaurantNotFoundError();
    }

    return managedRestaurant;
  }
}
