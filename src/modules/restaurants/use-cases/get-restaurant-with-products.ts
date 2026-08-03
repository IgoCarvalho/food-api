import type { ProductsRepository } from "@/modules/products";
import { RestaurantNotFoundError } from "../errors/restaurant-not-found-error";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";

interface GetRestaurantWithProductsParams {
  restaurantId: string;
}

export class GetRestaurantWithProductsUseCase {
  private readonly restaurantsRepository: RestaurantsRepository;
  private readonly productsRepository: ProductsRepository;

  constructor(
    restaurantsRepository: RestaurantsRepository,
    productsRepository: ProductsRepository
  ) {
    this.restaurantsRepository = restaurantsRepository;
    this.productsRepository = productsRepository;
  }

  async execute({ restaurantId }: GetRestaurantWithProductsParams) {
    const restaurant = await this.restaurantsRepository.findById(restaurantId);

    if (!restaurant) {
      throw new RestaurantNotFoundError();
    }

    const products =
      await this.productsRepository.findManyByRestaurantId(restaurantId);

    return {
      ...restaurant,
      products,
    };
  }
}
