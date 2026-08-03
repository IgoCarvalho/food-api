import { db } from "@/shared/database/client";
import { users } from "@/shared/database/schema/users";
import type {
  CreateUserData,
  UserRow,
  UsersRepository,
} from "../users-repository";

export class SqliteUsersRepository implements UsersRepository {
  async findById(id: string): Promise<UserRow | null> {
    const user = await db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.id, id),
    });

    return user ?? null;
  }

  async findByEmail(email: string): Promise<UserRow | null> {
    const user = await db.query.users.findFirst({
      where: (fields, { eq }) => eq(fields.email, email),
    });

    return user ?? null;
  }

  async create(data: CreateUserData): Promise<UserRow> {
    const [user] = await db.insert(users).values(data).returning();

    if (!user) {
      throw new Error("Failed to create user.");
    }

    return user;
  }
}
