import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { ProductNotFoundError } from "../errors/product-not-found-error";
import type { ProductsRepository } from "../repositories/products-repository";

interface DeleteProductParams {
  productId: string;
  restaurantId?: string;
}

export class DeleteProductUseCase {
  private readonly productsRepository: ProductsRepository;

  constructor(productsRepository: ProductsRepository) {
    this.productsRepository = productsRepository;
  }

  async execute({
    productId,
    restaurantId,
  }: DeleteProductParams): Promise<void> {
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

    await this.productsRepository.delete(productId);
  }
}
