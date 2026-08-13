import { eq } from "drizzle-orm";
import type { AppDb } from "@/shared/database/client";
import { sessions } from "@/shared/database/schema/sessions";
import type {
  CreateSessionData,
  SessionRow,
  SessionsRepository,
} from "../sessions-repository";

export class SqliteSessionsRepository implements SessionsRepository {
  constructor(private readonly db: AppDb) {}

  async create(data: CreateSessionData): Promise<SessionRow> {
    const id = crypto.randomUUID();

    await this.db.insert(sessions).values({
      id,
      userId: data.userId,
      restaurantId: data.restaurantId,
      expiresAt: data.expiresAt.toISOString(),
    });

    return {
      id,
      userId: data.userId,
      restaurantId: data.restaurantId ?? null,
      expiresAt: data.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    };
  }

  async findById(id: string): Promise<SessionRow | null> {
    const session = await this.db.query.sessions.findFirst({
      where: (fields, { eq: equals }) => equals(fields.id, id),
    });

    if (!session) {
      return null;
    }

    return {
      ...session,
      expiresAt: new Date(session.expiresAt),
      revokedAt: session.revokedAt ? new Date(session.revokedAt) : null,
      createdAt: new Date(session.createdAt),
    };
  }

  async revoke(id: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ revokedAt: new Date().toISOString() })
      .where(eq(sessions.id, id));
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ revokedAt: new Date().toISOString() })
      .where(eq(sessions.userId, userId));
  }
}
