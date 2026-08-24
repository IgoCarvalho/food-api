import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type { ProductsRepository } from "../repositories/products-repository";

interface ListProductsParams {
  restaurantId?: string;
}

export class ListProductsUseCase {
  private readonly productsRepository: ProductsRepository;

  constructor(productsRepository: ProductsRepository) {
    this.productsRepository = productsRepository;
  }

  async execute({ restaurantId }: ListProductsParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const products =
      await this.productsRepository.findManyByRestaurantId(restaurantId);

    return { products };
  }
}
