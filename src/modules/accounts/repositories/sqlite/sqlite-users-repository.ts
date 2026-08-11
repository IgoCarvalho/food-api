import type { AppDb } from "@/shared/database/client";
import { users } from "@/shared/database/schema/users";
import type {
  CreateUserData,
  UserRow,
  UsersRepository,
} from "../users-repository";

export class SqliteUsersRepository implements UsersRepository {
  constructor(private readonly db: AppDb) {}

  async findById(id: string): Promise<UserRow | null> {
    const user = await this.db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.id, id),
    });

    if (!user) {
      return null;
    }

    return {
      ...user,
      createdAt: new Date(user.createdAt),
      updatedAt: user.updatedAt ? new Date(user.updatedAt) : null,
    };
  }

  async findByUsername(username: string): Promise<UserRow | null> {
    const user = await this.db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.username, username),
    });

    if (!user) {
      return null;
    }

    return {
      ...user,
      createdAt: new Date(user.createdAt),
      updatedAt: user.updatedAt ? new Date(user.updatedAt) : null,
    };
  }

  async create(user: CreateUserData): Promise<UserRow> {
    const userId = user.id ?? crypto.randomUUID();
    const createdAt = new Date();

    await this.db.insert(users).values({
      id: userId,
      fullname: user.fullname,
      username: user.username,
      email: user.email,
      phone: user.phone,
      password: user.password,
      role: user.role,
      createdAt: createdAt.toISOString(),
    });

    return {
      id: userId,
      fullname: user.fullname,
      username: user.username,
      email: user.email ?? null,
      phone: user.phone ?? null,
      password: user.password,
      role: user.role,
      createdAt,
      updatedAt: null,
    };
  }
}
