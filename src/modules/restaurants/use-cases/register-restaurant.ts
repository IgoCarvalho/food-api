import type { UsersRepository } from "@/modules/accounts";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";

interface RegisterRestaurantParams {
  restaurantName: string;
  managerName: string;
  email: string;
  phone?: string;
}

export class RegisterRestaurantUseCase {
  private readonly usersRepository: UsersRepository;
  private readonly restaurantsRepository: RestaurantsRepository;

  constructor(
    usersRepository: UsersRepository,
    restaurantsRepository: RestaurantsRepository
  ) {
    this.usersRepository = usersRepository;
    this.restaurantsRepository = restaurantsRepository;
  }

  async execute({
    restaurantName,
    managerName,
    email,
    phone,
  }: RegisterRestaurantParams): Promise<void> {
    const manager = await this.usersRepository.create({
      name: managerName,
      email,
      phone,
      role: "manager",
    });

    await this.restaurantsRepository.create({
      name: restaurantName,
      managerId: manager.id,
    });
  }
}
