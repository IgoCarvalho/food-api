import type { Encrypter } from "@/shared/cryptography/interfaces/encrypter";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
} from "../constants";
import type { RefreshTokenPayload } from "../jwt-payloads";
import type { SessionsRepository } from "../repositories/sessions-repository";

interface RefreshSessionParams {
  refreshToken: string;
}

interface RefreshSessionResult {
  accessToken: string;
  refreshToken: string;
}

export class RefreshSessionUseCase {
  constructor(
    private readonly sessionsRepository: SessionsRepository,
    private readonly encrypter: Encrypter
  ) {}

  async execute({
    refreshToken,
  }: RefreshSessionParams): Promise<RefreshSessionResult> {
    const payload =
      await this.encrypter.verify<RefreshTokenPayload>(refreshToken);

    if (!payload || payload.type !== "refresh") {
      throw new UnauthorizedError();
    }

    const session = await this.sessionsRepository.findById(payload.jti);

    if (
      !session ||
      session.userId !== payload.sub ||
      session.revokedAt !== null ||
      session.expiresAt.getTime() <= Date.now()
    ) {
      throw new UnauthorizedError();
    }

    await this.sessionsRepository.revoke(session.id);

    const now = Math.floor(Date.now() / 1000);
    const restaurantId = session.restaurantId ?? undefined;

    const newSession = await this.sessionsRepository.create({
      userId: session.userId,
      restaurantId,
      expiresAt: new Date((now + REFRESH_TOKEN_TTL_SECONDS) * 1000),
    });

    const accessToken = await this.encrypter.encrypt({
      sub: session.userId,
      restaurantId,
      type: "access",
      exp: now + ACCESS_TOKEN_TTL_SECONDS,
    });

    const newRefreshToken = await this.encrypter.encrypt({
      sub: session.userId,
      restaurantId,
      type: "refresh",
      jti: newSession.id,
      exp: now + REFRESH_TOKEN_TTL_SECONDS,
    } satisfies RefreshTokenPayload);

    return { accessToken, refreshToken: newRefreshToken };
  }
}
