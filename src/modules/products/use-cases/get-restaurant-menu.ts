import type { RestaurantsRepository } from "@/modules/restaurants";
import { RestaurantNotFoundError } from "@/modules/restaurants/errors/restaurant-not-found-error";
import type { ProductsRepository } from "../repositories/products-repository";

interface GetRestaurantMenuParams {
  restaurantId: string;
}

export class GetRestaurantMenuUseCase {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly restaurantsRepository: RestaurantsRepository
  ) {}

  async execute({ restaurantId }: GetRestaurantMenuParams) {
    const restaurant = await this.restaurantsRepository.findById(restaurantId);

    if (!restaurant) {
      throw new RestaurantNotFoundError();
    }

    const products =
      await this.productsRepository.findActiveByRestaurantId(restaurantId);

    return { products };
  }
}
