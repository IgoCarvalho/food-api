import type { CuisineType } from "../cuisine-types";
import type { RestaurantsRepository } from "../repositories/restaurants-repository";
import { OpeningHours, type OpeningHoursData } from "../services/opening-hours";

interface UpdateProfileParams {
  restaurantId: string;
  name?: string;
  description?: string | null;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  phone?: string | null;
  address?: string | null;
  cuisineType?: CuisineType | null;
  deliveryFee?: number | null;
  minimumOrder?: number | null;
  deliveryTimeMinutes?: number | null;
  active?: boolean;
  openingHours?: OpeningHoursData | null;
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
  }: UpdateProfileParams): Promise<void> {
    let serializedOpeningHours: string | null | undefined;

    if (openingHours === null) {
      serializedOpeningHours = null;
    } else if (openingHours) {
      serializedOpeningHours = OpeningHours.from(openingHours).serialize();
    }

    await this.restaurantsRepository.update(restaurantId, {
      name,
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
      openingHours: serializedOpeningHours,
    });
  }
}
