import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type { UsersRepository } from "../repositories/users-repository";

interface GetProfileParams {
  userId: string;
}

export class GetProfileUseCase {
  private readonly usersRepository: UsersRepository;

  constructor(usersRepository: UsersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute({ userId }: GetProfileParams) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedError();
    }

    return user;
  }
}
