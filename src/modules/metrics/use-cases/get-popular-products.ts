import type { ProductsRepository } from "@/modules/products";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";

interface GetPopularProductsParams {
  restaurantId?: string;
}

export class GetPopularProductsUseCase {
  private readonly productsRepository: ProductsRepository;

  constructor(productsRepository: ProductsRepository) {
    this.productsRepository = productsRepository;
  }

  async execute({ restaurantId }: GetPopularProductsParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const popularProducts =
      await this.productsRepository.findPopularByRestaurantId(restaurantId);

    return {
      popularProducts,
    };
  }
}
