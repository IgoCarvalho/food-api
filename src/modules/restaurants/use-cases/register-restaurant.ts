import type { UsersRepository } from "@/modules/accounts";
import type { HashGenerator } from "@/shared/cryptography/interfaces/hash-generator";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type { CuisineType } from "../cuisine-types";
import { RestaurantAlreadyExistsError } from "../errors/restaurant-already-exists-error";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";
import { OpeningHours, type OpeningHoursData } from "../services/opening-hours";

interface RegisterRestaurantParams {
  fullname: string;
  username: string;
  password: string;
  restaurantName: string;
  description?: string;
  avatarUrl?: string;
  coverImageUrl?: string;
  phone?: string;
  address?: string;
  cuisineType?: CuisineType;
  deliveryFee?: number;
  minimumOrder?: number;
  deliveryTimeMinutes?: number;
  active?: boolean;
  openingHours?: OpeningHoursData;
}

export class RegisterRestaurantUseCase {
  private readonly usersRepository: UsersRepository;
  private readonly restaurantsRepository: RestaurantsRepository;
  private readonly hashGenerator: HashGenerator;

  constructor(
    usersRepository: UsersRepository,
    restaurantsRepository: RestaurantsRepository,
    hashGenerator: HashGenerator
  ) {
    this.usersRepository = usersRepository;
    this.restaurantsRepository = restaurantsRepository;
    this.hashGenerator = hashGenerator;
  }

  async execute({
    fullname,
    username,
    password,
    restaurantName,
    description,
    avatarUrl,
    coverImageUrl,
    phone,
    address,
    cuisineType,
    deliveryFee,
    minimumOrder,
    deliveryTimeMinutes,
    active,
    openingHours,
  }: RegisterRestaurantParams): Promise<void> {
    const usernameInUse = await this.usersRepository.findByUsername(username);

    if (usernameInUse) {
      throw new UnauthorizedError();
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    const manager = await this.usersRepository.create({
      fullname,
      username,
      password: hashedPassword,
      role: "manager",
    });

    const existingRestaurant = await this.restaurantsRepository.findByManagerId(
      manager.id
    );

    if (existingRestaurant) {
      throw new RestaurantAlreadyExistsError();
    }

    await this.restaurantsRepository.create({
      name: restaurantName,
      managerId: manager.id,
      description,
      avatarUrl,
      coverImageUrl,
      phone,
      address,
      cuisineType,
      deliveryFee,
      minimumOrder,
      deliveryTimeMinutes,
      active,
      openingHours: openingHours
        ? OpeningHours.from(openingHours).serialize()
        : undefined,
    });
  }
}
