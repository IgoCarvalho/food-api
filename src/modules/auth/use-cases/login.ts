import type { UsersRepository } from "@/modules/accounts";
import type { RestaurantsRepository } from "@/modules/restaurants";
import type { Encrypter } from "@/shared/cryptography/interfaces/encrypter";
import type { HashComparer } from "@/shared/cryptography/interfaces/hash-comparer";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import {
  ACCESS_COOKIE_NAME,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_SECONDS,
} from "../constants";
import type { RefreshTokenPayload } from "../jwt-payloads";
import type { SessionsRepository } from "../repositories/sessions-repository";

interface LoginParams {
  username: string;
  password: string;
}

interface LoginResult {
  accessToken: string;
  refreshToken: string;
}

export class LoginUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly restaurantsRepository: RestaurantsRepository,
    private readonly sessionsRepository: SessionsRepository,
    private readonly hashComparer: HashComparer,
    private readonly encrypter: Encrypter
  ) {}

  async execute({ username, password }: LoginParams): Promise<LoginResult> {
    const user = await this.usersRepository.findByUsername(username);

    const isPasswordValid = user
      ? await this.hashComparer.compare(password, user.password)
      : false;

    if (!(user && isPasswordValid)) {
      throw new UnauthorizedError();
    }

    const managedRestaurant = await this.restaurantsRepository.findByManagerId(
      user.id
    );
    const restaurantId = managedRestaurant?.id;

    const now = Math.floor(Date.now() / 1000);

    const session = await this.sessionsRepository.create({
      userId: user.id,
      restaurantId,
      expiresAt: new Date((now + REFRESH_TOKEN_TTL_SECONDS) * 1000),
    });

    const accessToken = await this.encrypter.encrypt({
      sub: user.id,
      restaurantId,
      type: ACCESS_COOKIE_NAME,
      exp: now + ACCESS_TOKEN_TTL_SECONDS,
    });

    const refreshToken = await this.encrypter.encrypt({
      sub: user.id,
      restaurantId,
      type: REFRESH_COOKIE_NAME,
      jti: session.id,
      exp: now + REFRESH_TOKEN_TTL_SECONDS,
    } satisfies RefreshTokenPayload);

    return { accessToken, refreshToken };
  }
}
