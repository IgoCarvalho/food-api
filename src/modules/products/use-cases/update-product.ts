import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import { ProductNotFoundError } from "../errors/product-not-found-error";
import type { ProductsRepository } from "../repositories/products-repository";

interface UpdateProductParams {
  productId: string;
  restaurantId?: string;
  name?: string;
  description?: string | null;
  priceInCents?: number;
  imageUrl?: string | null;
  category?: string | null;
  active?: boolean;
}

export class UpdateProductUseCase {
  private readonly productsRepository: ProductsRepository;

  constructor(productsRepository: ProductsRepository) {
    this.productsRepository = productsRepository;
  }

  async execute({
    productId,
    restaurantId,
    name,
    description,
    priceInCents,
    imageUrl,
    category,
    active,
  }: UpdateProductParams): Promise<void> {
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

    await this.productsRepository.update(productId, {
      name,
      description,
      priceInCents,
      imageUrl,
      category,
      active,
    });
  }
}
