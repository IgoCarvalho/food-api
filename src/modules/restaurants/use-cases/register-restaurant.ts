import type { RestaurantsRepository } from "../repositories/restaurants-repository";

interface RegisterRestaurantParams {
  managerId: string;
  restaurantName: string;
  description?: string;
}

export class RegisterRestaurantUseCase {
  private readonly restaurantsRepository: RestaurantsRepository;

  constructor(restaurantsRepository: RestaurantsRepository) {
    this.restaurantsRepository = restaurantsRepository;
  }

  async execute({
    managerId,
    restaurantName,
    description,
  }: RegisterRestaurantParams): Promise<void> {
    await this.restaurantsRepository.create({
      name: restaurantName,
      description,
      managerId,
    });
  }
}
