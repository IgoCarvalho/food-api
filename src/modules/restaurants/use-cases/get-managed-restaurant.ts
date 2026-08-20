import { RestaurantNotFoundError } from "../errors/restaurant-not-found-error";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";
import { OpeningHours } from "../services/opening-hours";

interface GetManagedRestaurantParams {
  restaurantId: string;
}

export class GetManagedRestaurantUseCase {
  private readonly restaurantsRepository: RestaurantsRepository;

  constructor(restaurantsRepository: RestaurantsRepository) {
    this.restaurantsRepository = restaurantsRepository;
  }

  async execute({ restaurantId }: GetManagedRestaurantParams) {
    const managedRestaurant =
      await this.restaurantsRepository.findById(restaurantId);

    if (!managedRestaurant) {
      throw new RestaurantNotFoundError();
    }

    return {
      ...managedRestaurant,
      openingHours:
        OpeningHours.parse(managedRestaurant.openingHours)?.toJSON() ?? null,
    };
  }
}
