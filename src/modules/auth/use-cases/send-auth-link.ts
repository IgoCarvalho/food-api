import { createId as createCuid2 } from "@paralleldrive/cuid2";
import type { UsersRepository } from "@/modules/accounts";
import { env } from "@/shared/env";
import { UserNotFoundError } from "../errors/user-not-found-error";
import type { AuthLinksRepository } from "../repositories/auth-links-repository";

interface SendAuthLinkParams {
  email: string;
}

interface SendAuthLinkResult {
  authLink: string;
}

export class SendAuthLinkUseCase {
  private readonly usersRepository: UsersRepository;
  private readonly authLinksRepository: AuthLinksRepository;

  constructor(
    usersRepository: UsersRepository,
    authLinksRepository: AuthLinksRepository
  ) {
    this.usersRepository = usersRepository;
    this.authLinksRepository = authLinksRepository;
  }

  async execute({ email }: SendAuthLinkParams): Promise<SendAuthLinkResult> {
    const userFromEmail = await this.usersRepository.findByEmail(email);

    if (!userFromEmail) {
      throw new UserNotFoundError();
    }

    const authLinkCode = createCuid2();

    await this.authLinksRepository.create({
      code: authLinkCode,
      userId: userFromEmail.id,
    });

    const authLink = new URL("/auth-links/authenticate", env.API_BASE_URL);
    authLink.searchParams.set("code", authLinkCode);
    authLink.searchParams.set("redirect", env.AUTH_REDIRECT_URL);

    return {
      authLink: authLink.toString(),
    };
  }
}
