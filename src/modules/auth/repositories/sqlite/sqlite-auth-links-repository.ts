import { eq } from "drizzle-orm";
import { db } from "@/shared/database/client";
import { authLinks } from "@/shared/database/schema/auth-links";
import type {
  AuthLinkRow,
  AuthLinksRepository,
  CreateAuthLinkData,
} from "../auth-links-repository";

export class SqliteAuthLinksRepository implements AuthLinksRepository {
  async findByCode(code: string): Promise<AuthLinkRow | null> {
    const authLink = await db.query.authLinks.findFirst({
      where: (fields, { eq }) => eq(fields.code, code),
    });

    return authLink ?? null;
  }

  async create({ code, userId }: CreateAuthLinkData): Promise<void> {
    await db.insert(authLinks).values({
      code,
      userId,
    });
  }

  async delete(id: string): Promise<void> {
    await db.delete(authLinks).where(eq(authLinks.id, id));
  }
}
