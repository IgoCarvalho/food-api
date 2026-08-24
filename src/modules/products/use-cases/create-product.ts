import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type { ProductsRepository } from "../repositories/products-repository";

interface CreateProductParams {
  restaurantId?: string;
  name: string;
  description?: string;
  priceInCents: number;
  imageUrl?: string;
  category?: string;
  active?: boolean;
}

export class CreateProductUseCase {
  private readonly productsRepository: ProductsRepository;

  constructor(productsRepository: ProductsRepository) {
    this.productsRepository = productsRepository;
  }

  async execute({
    restaurantId,
    name,
    description,
    priceInCents,
    imageUrl,
    category,
    active,
  }: CreateProductParams) {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    const product = await this.productsRepository.create({
      name,
      description,
      priceInCents,
      imageUrl,
      category,
      active,
      restaurantId,
    });

    return { product };
  }
}
