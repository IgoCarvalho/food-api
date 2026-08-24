import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { ProductNotFoundError } from "../errors/product-not-found-error";
import type { ProductsRepository } from "../repositories/products-repository";

interface GetProductParams {
  productId: string;
  restaurantId?: string;
}

export class GetProductUseCase {
  private readonly productsRepository: ProductsRepository;

  constructor(productsRepository: ProductsRepository) {
    this.productsRepository = productsRepository;
  }

  async execute({ productId, restaurantId }: GetProductParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const product = await this.productsRepository.findById(
      productId,
      restaurantId
    );

    if (!product) {
      throw new ProductNotFoundError();
    }

    return { product };
  }
}
