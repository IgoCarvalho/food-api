import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";

interface UpdateProfileParams {
  restaurantId?: string;
  name: string;
  description?: string;
}

export class UpdateProfileUseCase {
  private readonly restaurantsRepository: RestaurantsRepository;

  constructor(restaurantsRepository: RestaurantsRepository) {
    this.restaurantsRepository = restaurantsRepository;
  }

  async execute({
    restaurantId,
    name,
    description,
  }: UpdateProfileParams): Promise<void> {
    if (!restaurantId) {
      throw new UnauthorizedError();
    }

    await this.restaurantsRepository.update(restaurantId, {
      name,
      description,
    });
  }
}
