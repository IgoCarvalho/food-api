import dayjs from "dayjs";
import type { RestaurantsRepository } from "@/modules/restaurants";
import { AuthLinkExpiredError } from "../errors/auth-link-expired-error";
import { AuthLinkNotFoundError } from "../errors/auth-link-not-found-error";
import type { AuthLinksRepository } from "../repositories/auth-links-repository";

interface AuthenticateFromLinkParams {
  code: string;
}

interface AuthenticateFromLinkResult {
  userId: string;
  restaurantId?: string;
}

export class AuthenticateFromLinkUseCase {
  private readonly authLinksRepository: AuthLinksRepository;
  private readonly restaurantsRepository: RestaurantsRepository;

  constructor(
    authLinksRepository: AuthLinksRepository,
    restaurantsRepository: RestaurantsRepository
  ) {
    this.authLinksRepository = authLinksRepository;
    this.restaurantsRepository = restaurantsRepository;
  }

  async execute({
    code,
  }: AuthenticateFromLinkParams): Promise<AuthenticateFromLinkResult> {
    const authLinkFromCode = await this.authLinksRepository.findByCode(code);

    if (!authLinkFromCode) {
      throw new AuthLinkNotFoundError();
    }

    const daysSinceAuthLinkWasCreated = dayjs().diff(
      authLinkFromCode.createdAt,
      "days"
    );

    if (daysSinceAuthLinkWasCreated > 7) {
      throw new AuthLinkExpiredError();
    }

    const managedRestaurant = await this.restaurantsRepository.findByManagerId(
      authLinkFromCode.userId
    );

    await this.authLinksRepository.delete(authLinkFromCode.id);

    return {
      userId: authLinkFromCode.userId,
      restaurantId: managedRestaurant?.id,
    };
  }
}
