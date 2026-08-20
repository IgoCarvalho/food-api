import type { HashGenerator } from "@/shared/cryptography/interfaces/hash-generator";
import { UnauthorizedError } from "@/shared/errors/unauthorized-error";
import type {
  UserRole,
  UsersRepository,
} from "../repositories/users-repository";

interface CreateAccountParams {
  username: string;
  fullname: string;
  password: string;
  role?: UserRole;
}

export class CreateAccountUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly hashGenerator: HashGenerator
  ) {}

  async execute({ fullname, username, password, role }: CreateAccountParams) {
    const usernameInUse = await this.usersRepository.findByUsername(username);

    if (usernameInUse) {
      throw new UnauthorizedError();
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    const user = await this.usersRepository.create({
      fullname,
      password: hashedPassword,
      username,
      role: role || "customer",
    });

    return { user };
  }
}
