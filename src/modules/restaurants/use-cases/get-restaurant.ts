import { RestaurantNotFoundError } from "../errors/restaurant-not-found-error";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";
import { OpeningHours } from "../services/opening-hours";

interface GetRestaurantParams {
  restaurantId: string;
}

export class GetRestaurantUseCase {
  private readonly restaurantsRepository: RestaurantsRepository;

  constructor(restaurantsRepository: RestaurantsRepository) {
    this.restaurantsRepository = restaurantsRepository;
  }

  async execute({ restaurantId }: GetRestaurantParams) {
    const restaurant = await this.restaurantsRepository.findById(restaurantId);

    if (!restaurant) {
      throw new RestaurantNotFoundError();
    }

    return {
      ...restaurant,
      openingHours:
        OpeningHours.parse(restaurant.openingHours)?.toJSON() ?? null,
    };
  }
}
