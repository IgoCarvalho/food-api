import type { Encrypter } from "@/shared/cryptography/interfaces/encrypter";
import type { RefreshTokenPayload } from "../jwt-payloads";
import type { SessionsRepository } from "../repositories/sessions-repository";

interface SignOutParams {
  refreshToken: string;
}

export class SignOutUseCase {
  constructor(
    private readonly sessionsRepository: SessionsRepository,
    private readonly encrypter: Encrypter
  ) {}

  async execute({ refreshToken }: SignOutParams): Promise<void> {
    const payload =
      await this.encrypter.verify<RefreshTokenPayload>(refreshToken);

    if (!payload || payload.type !== "refresh") {
      return;
    }

    await this.sessionsRepository.revoke(payload.jti);
  }
}
